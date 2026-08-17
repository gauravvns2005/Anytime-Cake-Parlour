import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  bannerImage: { type: String, required: true },
  code: { type: String, default: '' },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  priority: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Deal', dealSchema);
