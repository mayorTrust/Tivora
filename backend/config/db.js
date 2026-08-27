import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    // Check if URI is not provided, is a placeholder, or doesn't have a valid connection scheme
    if (
      !uri ||
      uri.includes('...') ||
      uri.startsWith('MY_') ||
      uri === 'mongodb+srv://' ||
      uri === 'mongodb://' ||
      (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'))
    ) {
      console.log("MONGODB_URI not configured or placeholder detected. Operating seamlessly with Firestore & in-memory store.");
      return;
    }
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Optional MongoDB connection bypassed (${error.message}). Continuing seamlessly with Firestore.`);
  }
};
