import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import corsOptions from './config/cors.js';
import ApiResponse from './utils/ApiResponse.js';
import compressionMiddleware from './middleware/compressionMiddleware.js';
import { autoInvalidateOnMutation } from './middleware/cacheMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import destinationRoutes from './routes/destinationRoutes.js';
import hotelRoutes from './routes/hotelRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import hotelBookingRoutes from './routes/hotelBookingRoutes.js';
import guideRoutes from './routes/guideRoutes.js';
import guideBookingRoutes from './routes/guideBookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import favouriteRoutes from './routes/favouriteRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

// Security headers and CORS
app.use(helmet());
app.use(cors(corsOptions));

// Body & cookie parsing + response compression & cache invalidation
app.use(compressionMiddleware);
app.use(autoInvalidateOnMutation);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/api/health', (_req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

  return ApiResponse.success(res, {
    message: 'Ceylon Escape API is operational',
    data: {
      service: 'ceylon-escape-api',
      environment: process.env.NODE_ENV || 'development',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

// Auth, Uploads, Bookings, Favourites, Notifications & Admin routes
app.use('/api/auth', authRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/hotel-bookings', hotelBookingRoutes);
app.use('/api/guide-bookings', guideBookingRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Public & partner resource routes
app.use('/api', publicRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/guides', guideRoutes);
app.use('/api/reviews', reviewRoutes);

// 404 and global error handlers
app.use(notFound);
app.use(errorHandler);

export default app;
