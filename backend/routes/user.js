import express from 'express';
import { db } from '../models/database.js';
import fs from 'fs';
import path from 'path';
import { isMongoConnected } from '../config/db.js';

const router = express.Router();

// GET user stats
router.get('/', async (req, res) => {
  try {
    const user = await db.getUser();
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to reset user state
router.post('/reset', async (req, res) => {
  try {
    if (isMongoConnected()) {
      // In MongoDB mode, drop collections
      const collections = Object.keys(mongoose.connection.collections);
      for (const collectionName of collections) {
        await mongoose.connection.collections[collectionName].deleteMany({});
      }
    } else {
      // In JSON mode, delete database.json to let it reseed on next boot
      const dbFilePath = path.resolve('data/database.json');
      if (fs.existsSync(dbFilePath)) {
        fs.unlinkSync(dbFilePath);
      }
    }
    
    // Fetch newly initialized user state
    const freshUser = await db.getUser();
    res.json({ message: 'Database reset successful', user: freshUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
