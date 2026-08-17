import Deal from '../models/Deal.js';

export const getDeals = async (req, res, next) => {
  try {
    const deals = await Deal.find({ isActive: true }).sort({ priority: -1 });
    res.status(200).json({ success: true, deals });
  } catch (error) {
    next(error);
  }
};

export const createDeal = async (req, res, next) => {
  try {
    const deal = await Deal.create(req.body);
    res.status(201).json({ success: true, deal });
  } catch (error) {
    next(error);
  }
};

export const updateDeal = async (req, res, next) => {
  try {
    const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, deal });
  } catch (error) {
    next(error);
  }
};

export const deleteDeal = async (req, res, next) => {
  try {
    await Deal.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Deal deleted' });
  } catch (error) {
    next(error);
  }
};
