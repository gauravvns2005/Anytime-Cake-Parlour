import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anytimecake';
    if (mongoUri.includes('<db_username>')) {
      console.warn('\n⚠️ [Database Notice] MONGODB_URI in backend/.env contains "<db_username>". Please set your actual database username and password in backend/.env to connect to MongoDB Atlas.\n');
      return;
    }
    const conn = await mongoose.connect(mongoUri);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Notice] Could not connect to MongoDB (${error.message}). Running server...`);
  }
};
