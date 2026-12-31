import Category from '../models/Category.js';
import Product from '../models/Product.js';

// --- Public storefront reads (scoped via req.organization, set by resolvePublicOrg) ---

export const getPublicCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ organization: req.organization._id }).sort('name').lean();
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export const getPublicCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, organization: req.organization._id }).lean();
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (error) {
    next(error);
  }
};

// --- Admin CRUD (scoped via req.scopedOrgId, set by requireOrgAdmin) ---

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ organization: req.scopedOrgId }).sort('name');
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    const category = await Category.create({ name, description, image, organization: req.scopedOrgId });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!category) return res.status(404).json({ message: 'Category not found' });

    category.name = req.body.name ?? category.name;
    category.description = req.body.description ?? category.description;
    category.image = req.body.image ?? category.image;

    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      return res.status(400).json({ message: `Cannot delete category with ${productCount} product(s) assigned to it` });
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
