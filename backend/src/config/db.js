import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using Mongoose and attaches lifecycle listeners.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI (or MONGODB_URI) is not defined in environment variables.');
  }

  const conn = await mongoose.connect(mongoUri, {
    autoIndex: process.env.NODE_ENV !== 'production',
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 30000,
    compressors: ['zlib'],
  });

  console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
  return conn;
};

export default connectDB;
