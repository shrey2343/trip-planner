import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors'
import connectDB from './config/db.js';
import { config } from './config/config.js';
import userRoutes from './routes/userRoutes.js'
import tripRoutes from './routes/tripRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import expenseRoutes from './routes/expenseRoutes.js'
import destinationRoutes from './routes/destinationRoutes.js'
import authRoutes from './routes/authRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import razorpayRoutes from './routes/razorpayRoutes.js'
import aiRoutes from './routes/aiRoutes.js'
import weatherRoutes from './routes/weatherRoutes.js'
import currencyRoutes from './routes/currencyRoutes.js'
import insuranceRoutes from './routes/insuranceRoutes.js'
import checklistRoutes from './routes/checklistRoutes.js'

connectDB();

const app=express();
app.use(express.json());

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true }));

// Log environment variables after dotenv loads them
console.log('Environment check after dotenv load:');
console.log('- RAZORPAY_KEY_ID present:', !!process.env.RAZORPAY_KEY_ID);
console.log('- RAZORPAY_KEY_SECRET present:', !!process.env.RAZORPAY_KEY_SECRET);
console.log('- CORS_ORIGIN:', process.env.CORS_ORIGIN || 'default (localhost:5173)');

// Test route to verify backend is working
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!', timestamp: new Date().toISOString() });
});

app.use("/api/users", userRoutes);
app.use('/api/trips', tripRoutes);
app.use("/api/profiles", profileRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/destinations',destinationRoutes)
app.use('/api/payments', paymentRoutes);
app.use('/api/payment', razorpayRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use("/api/auth", authRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/currency', currencyRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/checklist', checklistRoutes);

const PORT = config.PORT;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${config.NODE_ENV}`);
    console.log(`MongoDB: ${config.MONGODB_URI}`);
    console.log(`Test the backend: http://localhost:${PORT}/api/test`);
});
