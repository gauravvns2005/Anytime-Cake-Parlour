import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  storeName: { type: String, default: 'Anytime Cake Parlour' },
  address: { type: String, default: 'Shop 12, Luxury Galleria, Park Street, New Delhi - 110001' },
  phone: { type: String, default: '+91 98765 43210' },
  email: { type: String, default: 'orders@anytimecake.com' },
  openingHours: { type: String, default: 'Mon - Sun: 09:00 AM - 11:00 PM' },
  deliveryFee: { type: Number, default: 49 },
  freeDeliveryThreshold: { type: Number, default: 999 },
  pickupTiming: { type: String, default: '10:00 AM - 10:00 PM' },
  socialLinks: {
    instagram: { type: String, default: 'https://instagram.com/anytimecake' },
    facebook: { type: String, default: 'https://facebook.com/anytimecake' },
    whatsapp: { type: String, default: 'https://wa.me/919876543210' }
  }
}, { timestamps: true });

export default mongoose.model('Settings', settingsSchema);
