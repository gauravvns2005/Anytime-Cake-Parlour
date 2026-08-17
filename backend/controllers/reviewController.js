import Review from '../models/Review.js';
import Cake from '../models/Cake.js';

export const getCakeReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ cake: req.params.cakeId, isHidden: false }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

export const addReview = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Only logged-in customers can submit a review. Please sign in.' });
    }

    const { cakeId, rating, comment, userName, userAvatar, images } = req.body;
    const cake = await Cake.findById(cakeId);
    if (!cake) {
      return res.status(404).json({ success: false, message: 'Cake not found' });
    }

    const review = await Review.create({
      user: req.user._id,
      userName: req.user.name || userName || 'Verified Customer',
      userAvatar: req.user.avatar || userAvatar || '',
      cake: cakeId,
      rating: Number(rating),
      comment,
      images: images || []
    });

    const allReviews = await Review.find({ cake: cakeId, isHidden: false });
    const avgRating = allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;

    cake.numReviews = allReviews.length;
    cake.rating = Number(avgRating.toFixed(1));
    await cake.save();

    res.status(201).json({ success: true, review, cakeRating: cake.rating });
  } catch (error) {
    next(error);
  }
};

export const getAllAdminReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({}).populate('cake', 'name').sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

export const toggleHideReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    review.isHidden = !review.isHidden;
    await review.save();
    res.status(200).json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
