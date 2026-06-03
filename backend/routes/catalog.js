import express from 'express';
import { db } from '../models/database.js';

const router = express.Router();

// GET all species in catalog
router.get('/', async (req, res) => {
  try {
    const catalog = await db.getCatalog();
    res.json(catalog);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET specific species by ID
router.get('/:id', async (req, res) => {
  try {
    const species = await db.getSpeciesById(req.params.id);
    if (!species) {
      return res.status(404).json({ error: 'Species not found' });
    }
    res.json(species);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
