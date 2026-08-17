import Razorpay from 'razorpay';
import dotenv from 'dotenv';
dotenv.config();

export const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_sampleKey123',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'sample_secret_456'
});
