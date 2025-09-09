import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Prefer environment variable for MongoDB URI, fallback to config file if not set
let mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  const configPath = path.join(__dirname, 'config', 'default.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    mongoURI = config.mongoURI;
  } else {
    console.error('MongoDB URI not found in environment variables or config file.');
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected:', mongoURI))
  .catch(err => console.error('MongoDB connection error:', err));

connectDB();

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// API routes
import itemsRouter from './routes/items.js';
import usersRouter from './routes/users.js';
import ordersRouter from './routes/orders.js';
import recommendationsRouter from './routes/recommendations.js';

app.use('/api/items', itemsRouter);
app.use('/api/users', usersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/recommendations', recommendationsRouter);

// Start server
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));