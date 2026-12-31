import mongoose from 'mongoose';
import Product from '../models/Product.js';

// Word search that works with Mongoose's sanitizeFilter (which blocks a plain $text query).
// Case-insensitive substring match on name, brand and description; user input is escaped.
const searchFilter = (search) => {
  if (typeof search !== 'string' || !search.trim()) return null;
  const escaped = search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    $or: ['name', 'brand', 'description'].map((field) => ({
      [field]: mongoose.trusted({ $regex: escaped, $options: 'i' }),
    })),
  };
};

const PAGE_SIZE = 12;

const buildListQuery = (organizationId, { category, search }) => {
  const query = { organization: organizationId, isActive: true };
  if (category) query.category = category;
  const searchQuery = searchFilter(search);
  if (searchQuery) Object.assign(query, searchQuery);
  return query;
};

const sortFor = (sort) =>
  sort === 'price_asc' ? { price: 1 } :
  sort === 'price_desc' ? { price: -1 } :
  { createdAt: -1, _id: -1 };

// --- Public storefront reads ---

export const getPublicProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, sort } = req.query;
    const query = buildListQuery(req.organization._id, { category, search });
    const pageNum = Math.max(1, parseInt(page, 10) || 1);

    const [total, products] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
      .populate('category', 'name slug')
      .sort(sortFor(sort))
      .skip((pageNum - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    ]);

    res.json({ products, page: pageNum, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
  } catch (error) {
    next(error);
  }
};

export const getPublicProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      organization: req.organization._id,
      isActive: true,
    })
      .populate('category', 'name slug')
      .lean();
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// --- Admin CRUD ---

export const getProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, sort } = req.query;
    const query = { organization: req.scopedOrgId };
    if (category) query.category = category;
    const searchQuery = searchFilter(search);
    if (searchQuery) Object.assign(query, searchQuery);

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortFor(sort))
      .skip((pageNum - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE);

    res.json({ products, page: pageNum, pages: Math.ceil(total / PAGE_SIZE) || 1, total });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, organization: req.scopedOrgId }).populate(
      'category',
      'name slug'
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, brand, stock, images } = req.body;
    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required' });
    }
    const product = await Product.create({
      name,
      description,
      price,
      category,
      brand,
      stock: stock ?? 0,
      images: images ?? [],
      organization: req.scopedOrgId,
    });
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const fields = ['name', 'description', 'price', 'category', 'brand', 'stock', 'images', 'isActive'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) product[field] = req.body[field];
    });

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};
