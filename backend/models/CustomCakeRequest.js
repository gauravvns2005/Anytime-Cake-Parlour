import mongoose from 'mongoose';

const customCakeRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String, required: true },
  cakeTitle: { type: String, required: true },
  preferredFlavor: { type: String, required: true },
  preferredWeight: { type: String, required: true },
  eventDate: { type: String, required: true },
  description: { type: String, required: true },
  referenceImage: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Ordered'],
    default: 'Pending'
  },
  adminPrice: { type: Number, default: 0 },
  adminNotes: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('CustomCakeRequest', customCakeRequestSchema);
