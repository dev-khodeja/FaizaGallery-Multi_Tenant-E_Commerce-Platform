import Section from '../models/Section.js';

// --- Public storefront reads ---

export const getPublicSections = async (req, res, next) => {
  try {
    const page = req.query.page || 'home';
    const sections = await Section.find({ organization: req.organization._id, page, isActive: true }).sort('order').lean();
    res.json(sections);
  } catch (error) {
    next(error);
  }
};

// --- Organization-admin CRUD ---

export const getSections = async (req, res, next) => {
  try {
    const page = req.query.page || 'home';
    const sections = await Section.find({ organization: req.scopedOrgId, page }).sort('order');
    res.json(sections);
  } catch (error) {
    next(error);
  }
};

export const createSection = async (req, res, next) => {
  try {
    const { page = 'home', type, content = {}, isActive = true } = req.body;
    if (!type) return res.status(400).json({ message: 'Section type is required' });

    const count = await Section.countDocuments({ organization: req.scopedOrgId, page });
    const section = await Section.create({
      organization: req.scopedOrgId,
      page,
      type,
      content,
      isActive,
      order: count,
    });
    res.status(201).json(section);
  } catch (error) {
    next(error);
  }
};

export const updateSection = async (req, res, next) => {
  try {
    const section = await Section.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!section) return res.status(404).json({ message: 'Section not found' });

    if (req.body.content !== undefined) section.content = req.body.content;
    if (req.body.isActive !== undefined) section.isActive = req.body.isActive;
    if (req.body.type !== undefined) section.type = req.body.type;

    const updated = await section.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteSection = async (req, res, next) => {
  try {
    const section = await Section.findOne({ _id: req.params.id, organization: req.scopedOrgId });
    if (!section) return res.status(404).json({ message: 'Section not found' });
    await section.deleteOne();
    res.json({ message: 'Section deleted' });
  } catch (error) {
    next(error);
  }
};

// Accepts an ordered array of section ids for a page and rewrites their `order` field
// to match — powers the admin's up/down reordering controls.
export const reorderSections = async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ message: 'orderedIds array is required' });
    }

    await Promise.all(
      orderedIds.map((id, index) =>
        Section.updateOne({ _id: id, organization: req.scopedOrgId }, { $set: { order: index } })
      )
    );

    const page = req.body.page || 'home';
    const sections = await Section.find({ organization: req.scopedOrgId, page }).sort('order');
    res.json(sections);
  } catch (error) {
    next(error);
  }
};
