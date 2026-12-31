import Exchange from '../models/Exchange.js';
import Order from '../models/Order.js';

export const createExchangeRequest = async (req, res, next) => {
  try {
    const { orderId, orderItemId, reason, resolutionType, issueType = 'Other' } = req.body;
    const validIssueTypes = ['Wrong product', 'Damaged product', 'Defective product', 'Missing item', 'Other'];
    const validResolutionTypes = ['exchange', 'refund'];

    if (
      !orderId ||
      !orderItemId ||
      typeof reason !== 'string' ||
      !reason.trim() ||
      reason.trim().length > 1000 ||
      !validResolutionTypes.includes(resolutionType) ||
      !validIssueTypes.includes(issueType)
    ) {
      return res.status(400).json({ message: 'Provide a valid order, item, issue type, reason, and resolution type' });
    }

    const order = await Order.findOne({ _id: orderId, organization: req.organization._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized for this order' });
    }
    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: 'Exchanges can only be requested for delivered orders' });
    }

    const orderItem = order.orderItems.id(orderItemId);
    if (!orderItem) return res.status(404).json({ message: 'Order item not found' });

    const existing = await Exchange.findOne({
      organization: req.organization._id,
      order: order._id,
      orderItemId,
    });
    if (existing) {
      return res.status(400).json({ message: 'An exchange request already exists for this item' });
    }

    const exchange = await Exchange.create({
      organization: req.organization._id,
      order: order._id,
      orderItemId,
      product: orderItem.product,
      user: req.user._id,
      issueType,
      reason: reason.trim(),
      resolutionType,
    });

    res.status(201).json(exchange);
  } catch (error) {
    next(error);
  }
};

export const getMyExchanges = async (req, res, next) => {
  try {
    const exchanges = await Exchange.find({ user: req.user._id, organization: req.organization._id })
      .populate('product', 'name images')
      .sort('-createdAt');
    res.json(exchanges);
  } catch (error) {
    next(error);
  }
};

export const getAllExchanges = async (req, res, next) => {
  try {
    const exchanges = await Exchange.find({ organization: req.scopedOrgId })
      .populate('product', 'name images')
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json(exchanges);
  } catch (error) {
    next(error);
  }
};

export const updateExchangeStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const validStatuses = ['Pending', 'Approved', 'Rejected', 'Completed'];
    if (
      !validStatuses.includes(status) ||
      typeof adminNote !== 'string' ||
      !adminNote.trim() ||
      adminNote.trim().length > 1000
    ) {
      return res.status(400).json({ message: 'Provide a valid status and customer feedback of at most 1000 characters' });
    }

    const exchange = await Exchange.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!exchange) return res.status(404).json({ message: 'Exchange request not found' });

    exchange.status = status;
    exchange.adminNote = adminNote.trim();

    const updated = await exchange.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};
