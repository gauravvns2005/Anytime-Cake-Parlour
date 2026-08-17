import mongoose from 'mongoose';

const weightOptionSchema = new mongoose.Schema({
  weight: { type: String, required: true }, 
  price: { type: Number, default: 0 },
  priceModifier: { type: Number, default: 0 } 
});

const cakeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  ingredients: [{ type: String }],
  price: { type: Number, required: true },
  discount: { type: Number, default: 0 }, 
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  flavors: [{ type: String }], 
  weightOptions: [weightOptionSchema],
  images: [{ type: String }], 
  isEggless: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isPopular: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  showOnHomepage: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  stock: { type: Number, default: 50 },
  rating: { type: Number, default: 5.0 },
  numReviews: { type: Number, default: 0 },
  estimatedPrepTime: { type: String, default: '3 Hours' }
}, { timestamps: true });

export default mongoose.model('Cake', cakeSchema);
