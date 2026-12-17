import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import { configureCloudinary } from './config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    configureCloudinary();

    // Connect MongoDB if MONGO_URI or MONGODB_URI is provided
    if (process.env.MONGO_URI || process.env.MONGODB_URI) {
      await connectDB();
    } else {
      console.warn(
        'Warning: MONGO_URI is not set. Create backend/.env from backend/.env.example to connect MongoDB.'
      );
    }

    const server = app.listen(PORT, () => {
      console.log(`Ceylon Escape server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Promise Rejection:', err.message);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
