import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { connectDB } from './config/db.js';
import { db } from './models/database.js';

import catalogRoutes from './routes/catalog.js';
import plantRoutes from './routes/plants.js';
import scanRoutes from './routes/scans.js';
import chatbotRoutes from './routes/chatbot.js';
import sensorRoutes from './routes/sensors.js';
import userRoutes from './routes/user.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to Database (MongoDB with JSON fallback)
await connectDB();

// Register REST Routes
app.use('/api/catalog', catalogRoutes);
app.use('/api/plants', plantRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/user', userRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Florae 3D Virtual Garden Platform API is running!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`🌐 API available at http://localhost:${PORT}`);
});

// Background simulation: Periodic sensor telemetry logging every 30 seconds
setInterval(async () => {
  try {
    const hour = new Date().getHours();
    let ambientLight = Math.floor(100 + Math.random() * 100);
    if (hour >= 6 && hour <= 18) {
      const rads = ((hour - 6) / 12) * Math.PI;
      ambientLight = Math.floor(200 + Math.sin(rads) * 700 + Math.random() * 100);
    }
    const temperature = Math.floor(20 + Math.sin(((hour - 6) / 12) * Math.PI) * 6 + (Math.random() * 4 - 2));

    const plants = await db.getPlants();
    let soilMoisture = 50;
    if (plants.length > 0) {
      const totalMoisture = plants.reduce((sum, p) => sum + (p.waterLevel ?? 50), 0);
      soilMoisture = Math.floor(totalMoisture / plants.length);
    } else {
      soilMoisture = Math.floor(35 + Math.random() * 25);
    }

    await db.createSensorLog({
      soilMoisture,
      ambientLight,
      temperature
    });
  } catch (err) {
    // Silent fail in background timer
  }
}, 30000);
