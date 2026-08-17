import Category from '../models/Category.js';

const sampleCategories = [
  { _id: 'cat_1', name: 'Birthday Cakes', slug: 'birthday', image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800', description: 'Exquisite 100% eggless cakes crafted to make every birthday unforgettable.' },
  { _id: 'cat_2', name: 'Anniversary Cakes', slug: 'anniversary', image: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80&w=800', description: 'Celebrate love with romantic floral designs.' },
  { _id: 'cat_3', name: 'Wedding Cakes', slug: 'wedding', image: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&q=80&w=800', description: 'Grand centerpieces tailored for royal celebrations.' },
  { _id: 'cat_4', name: 'Designer Cakes', slug: 'designer', image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=800', description: 'Handcrafted architectural works of art.' }
];

export const getCategories = async (req, res, next) => {
  try {
    let categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    if (categories.length === 0) categories = sampleCategories;
    res.status(200).json({ success: true, categories });
  } catch (error) {
    res.status(200).json({ success: true, categories: sampleCategories });
  }
};

export const getAllAdminCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({}).sort({ sortOrder: 1 });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, image, description, sortOrder } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const category = await Category.create({
      name,
      slug,
      image: image || 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=500',
      description,
      sortOrder: Number(sortOrder || 0)
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
