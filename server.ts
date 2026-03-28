import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = 3000;

// Ensure upload directories exist
const uploadsDir = path.join(process.cwd(), 'uploads');
const outputsDir = path.join(process.cwd(), 'outputs');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(outputsDir)) fs.mkdirSync(outputsDir, { recursive: true });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Setup EJS
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

// Serve static files
app.use(express.static(path.join(process.cwd(), 'public')));
app.use('/outputs', express.static(outputsDir));

// Database connection
async function connectDB() {
  try {
    let mongoUri = process.env.MONGO_URI;
    
    // Use MongoDB Memory Server if no URI is provided or if it's localhost (for local fully-contained preview)
    if (!mongoUri || mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost')) {
      console.log('Starting MongoDB Memory Server for preview...');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
    }

    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB at ${mongoUri}`);
    
    // Initialize admin user
    const { initAdmin } = await import('./server/controllers/adminController.js');
    await initAdmin();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Routes
import authRoutes from './server/routes/authRoutes.js';
import pdfRoutes from './server/routes/pdfRoutes.js';
import adminRoutes from './server/routes/adminRoutes.js';
import uiRoutes from './server/routes/uiRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/admin', adminRoutes);
app.use('/', uiRoutes);

// Start server
async function startServer() {
  await connectDB();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
