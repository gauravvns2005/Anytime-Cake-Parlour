import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  cake: { type: mongoose.Schema.Types.ObjectId, ref: 'Cake', required: false },
  name: { type: String, required: true },
  image: { type: String, required: true },
  selectedWeight: { type: String, required: true },
  selectedFlavor: { type: String, required: true },
  customMessage: { type: String, default: '' },
  isCustom: { type: Boolean, default: false },
  addons: {
    greetingCard: { type: Boolean, default: false },
    candles: { type: Boolean, default: false },
    knife: { type: Boolean, default: false },
    extraChocolate: { type: Boolean, default: false }
  },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  customerPhone: { type: String, required: true },
  orderItems: [orderItemSchema],
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  deliveryType: { type: String, enum: ['delivery', 'pickup'], default: 'delivery' },
  deliveryDate: { type: String, required: true },
  deliveryTimeSlot: { type: String, required: true },
  paymentMethod: { type: String, enum: ['Razorpay', 'COD', 'UPI'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  razorpayOrderId: { type: String, default: '' },
  razorpayPaymentId: { type: String, default: '' },
  orderStatus: {
    type: String,
    enum: ['Placed', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
    default: 'Placed'
  },
  itemsPrice: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  couponApplied: { type: String, default: '' },
  orderNotes: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
