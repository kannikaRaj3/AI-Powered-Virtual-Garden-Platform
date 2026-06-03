import express from 'express';
import { db } from '../models/database.js';

const router = express.Router();

// GET last 24 sensor logs for charts
router.get('/', async (req, res) => {
  try {
    const logs = await db.getSensorLogs(24);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to trigger a manual sensor reading poll
router.post('/poll', async (req, res) => {
  try {
    // Generate simulated telemetry based on time of day
    const hour = new Date().getHours();
    
    // Sunlight: higher during mid-day (10am-4pm)
    let ambientLight = Math.floor(100 + Math.random() * 100); // base dark
    if (hour >= 6 && hour <= 18) {
      // sine curve approximation for day brightness
      const rads = ((hour - 6) / 12) * Math.PI;
      ambientLight = Math.floor(200 + Math.sin(rads) * 700 + Math.random() * 100);
    }
    
    // Temperature: ranges 18°C - 30°C
    const temperature = Math.floor(20 + Math.sin(((hour - 6) / 12) * Math.PI) * 6 + (Math.random() * 4 - 2));

    // Get average moisture of all plants in garden
    const plants = await db.getPlants();
    let soilMoisture = 50; // default medium moisture
    if (plants.length > 0) {
      const totalMoisture = plants.reduce((sum, p) => sum + (p.waterLevel ?? 50), 0);
      soilMoisture = Math.floor(totalMoisture / plants.length);
    } else {
      soilMoisture = Math.floor(35 + Math.random() * 25);
    }

    const newLog = await db.createSensorLog({
      soilMoisture,
      ambientLight,
      temperature
    });

    res.status(201).json(newLog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
