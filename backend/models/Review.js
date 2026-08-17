import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String, required: true },
  userAvatar: { type: String, default: '' },
  cake: { type: mongoose.Schema.Types.ObjectId, ref: 'Cake', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  images: [{ type: String }],
  isHidden: { type: Boolean, default: false },
  isVerifiedPurchase: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Review', reviewSchema);
