import { getShippingPrice } from '../utils/shipping.js';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';


const releaseStock = (items) =>
  Promise.all(
    items.map((item) =>
      Product.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(item.product.toString()) },
        { $inc: { stock: item.qty } }
      )
    )
  );

// Atomically decrements stock for each requested item, refusing (and rolling back
// everything already decremented) if any item doesn't have enough stock. This avoids the
// check-then-write race condition where two concurrent orders could each pass a stock
// check and oversell the same item.
const reserveStock = async (organizationId, orderItems) => {
  const resolvedItems = [];

  for (const item of orderItems) {
    const product = await Product.collection.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(item.product),
        organization: organizationId,
        stock: { $gte: item.qty },
      },
      { $inc: { stock: -item.qty } },
      { returnDocument: 'before' }
    );

    if (!product) {
      // Roll back everything reserved so far in this order before failing.
      await releaseStock(resolvedItems);
      const exists = await Product.exists({ _id: item.product, organization: organizationId });
      const error = new Error(exists ? 'Insufficient stock for the requested item' : `Product not found: ${item.product}`);
      error.statusCode = exists ? 400 : 404;
      throw error;
    }

    resolvedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: product.price,
      qty: item.qty,
    });
  }

  return resolvedItems;
};

export const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, paymentMethod = 'cash_on_delivery', transactionId } = req.body;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }
    if (
      orderItems.some(
        (item) =>
          !item ||
          typeof item.product !== 'string' ||
          !mongoose.isValidObjectId(item.product) ||
          !Number.isSafeInteger(item.qty) ||
          item.qty <= 0
      )
    ) {
      return res.status(400).json({ message: 'Each order item must have a valid product and positive quantity' });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }
    const validPaymentMethods = ['cash_on_delivery', 'bkash', 'nagad', 'bangla_qr'];
    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ message: 'Invalid payment method' });
    }
    if (paymentMethod === 'bkash' && !req.organization.payment?.bkashNumber) {
      return res.status(400).json({ message: 'bKash payment is not configured' });
    }
    if (paymentMethod === 'nagad' && !req.organization.payment?.nagadNumber) {
      return res.status(400).json({ message: 'Nagad payment is not configured' });
    }
    if (paymentMethod === 'bangla_qr' && !req.organization.payment?.banglaQrUrl) {
      return res.status(400).json({ message: 'Bangla QR payment is not configured' });
    }
    if (paymentMethod !== 'cash_on_delivery' && (typeof transactionId !== 'string' || !transactionId.trim())) {
      return res.status(400).json({ message: 'Transaction ID is required for digital payments' });
    }

    // Ordering does not need a customer login. If the browser carries some other account's
    // cookie (e.g. the store admin testing the shop), treat the order as a guest order.
    if (req.user && (req.user.role !== 'customer' || req.user.organization?.toString() !== req.organization._id.toString())) {
      req.user = null;
    }

    const resolvedItems = await reserveStock(req.organization._id, orderItems);

    const itemsPrice = resolvedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingPrice = itemsPrice > 0 ? getShippingPrice(shippingAddress.city) : 0;
    const totalPrice = itemsPrice + shippingPrice;

    let order;
    try {
      order = await Order.create({
        organization: req.organization._id,
        user: req.user?._id || null,
        guestCustomer: req.user
          ? undefined
          : {
              name: typeof shippingAddress.name === 'string' ? shippingAddress.name.trim() : '',
              email: typeof shippingAddress.email === 'string' ? shippingAddress.email.trim() : '',
            },
        orderItems: resolvedItems,
        shippingAddress,
        paymentMethod,
        paymentResult:
          paymentMethod === 'cash_on_delivery'
            ? undefined
            : { transactionId: transactionId.trim(), status: 'Submitted' },
        itemsPrice,
        shippingPrice,
        totalPrice,
        status: 'Processing',
        isPaid: false,
      });
    } catch (error) {
      await releaseStock(resolvedItems);
      throw error;
    }

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id, organization: req.organization._id }).sort('-createdAt');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getMyOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, organization: req.organization._id }).populate(
      'user',
      'name email'
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (!order.user || order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ organization: req.scopedOrgId }).populate('user', 'name email').sort('-createdAt');
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const order = await Order.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const wasAlreadyCancelled = order.status === 'Cancelled';
    order.status = status;

    if (status === 'Delivered') {
      order.deliveredAt = new Date();
      // Cash on delivery is collected at the door. Digital payments must be verified by an admin.
      if (order.paymentMethod === 'cash_on_delivery' && !order.isPaid) {
        order.isPaid = true;
        order.paidAt = new Date();
      }
    }

    if (status === 'Cancelled' && !wasAlreadyCancelled) {
      await Promise.all(
        order.orderItems.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } }))
      );
    }

    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const updateOrderPayment = async (req, res, next) => {
  try {
    const { isPaid } = req.body;
    if (typeof isPaid !== 'boolean') {
      return res.status(400).json({ message: 'isPaid must be a boolean' });
    }

    const order = await Order.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status === 'Cancelled' && isPaid) {
      return res.status(400).json({ message: 'Cancelled orders cannot be marked as paid' });
    }

    order.isPaid = isPaid;
    order.paidAt = isPaid ? new Date() : undefined;
    if (order.paymentResult) {
      order.paymentResult.status = isPaid ? 'Verified' : 'Submitted';
      order.paymentResult.updateTime = isPaid ? new Date().toISOString() : undefined;
    }

    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};
