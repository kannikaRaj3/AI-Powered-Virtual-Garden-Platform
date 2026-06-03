import express from 'express';
import { db } from '../models/database.js';

const router = express.Router();

// Helper to simulate growth for a plant based on time elapsed
async function updatePlantGrowth(plant) {
  const species = await db.getSpeciesById(plant.catalogId);
  const now = new Date();
  
  // Fallback dates in case they are strings from JSON DB
  const lastUpdate = new Date(plant.lastUpdatedAt || plant.createdAt || now);
  const secondsElapsed = Math.floor((now - lastUpdate) / 1000);
  
  if (secondsElapsed <= 0) return plant;

  // Configuration for gameplay speeds (scaled down to seconds)
  // Water interval (e.g. 7 days in real life = 210 seconds in-game for fun pacing)
  const waterIntervalSeconds = (species?.waterInterval || 7) * 30; 
  const waterLoss = (100 / waterIntervalSeconds) * secondsElapsed;
  
  let waterLevel = Math.max(0, Math.floor((plant.waterLevel ?? 50) - waterLoss));
  
  // Growth time (e.g. 120 seconds for standard plants)
  const growthTimeSeconds = species?.growthTime || 120;
  let growthGain = 0;
  let health = plant.health ?? 100;
  
  if (waterLevel > 15) {
    const growthPerSec = 100 / growthTimeSeconds;
    const multiplier = plant.fertilized ? 2.0 : 1.0;
    growthGain = growthPerSec * secondsElapsed * multiplier;
    
    // Health slowly recovers if watered
    if (health < 100) {
      health = Math.min(100, health + Math.floor(1 * secondsElapsed));
    }
  } else {
    // Health drops if dry
    const healthLossPerSec = 0.8; 
    health = Math.max(0, Math.floor(health - healthLossPerSec * secondsElapsed));
  }
  
  let growthPercent = Math.min(100, (plant.growthPercent ?? 0) + growthGain);
  
  // Stage transitions: Seed (0-19%) -> Sprout (20-49%) -> Veg (50-79%) -> Flower (80-99%) -> Harvest (100%)
  let growthStage = plant.growthStage || 'Seed';
  if (growthPercent >= 100) {
    growthStage = 'Harvest';
  } else if (growthPercent >= 80) {
    growthStage = 'Flower';
  } else if (growthPercent >= 50) {
    growthStage = 'Veg';
  } else if (growthPercent >= 20) {
    growthStage = 'Sprout';
  } else {
    growthStage = 'Seed';
  }

  const updatedFields = {
    waterLevel,
    growthPercent: parseFloat(growthPercent.toFixed(1)),
    growthStage,
    health,
    lastUpdatedAt: now
  };

  // Persist calculations
  return await db.updatePlant(plant.id || plant._id, updatedFields);
}

// GET all plants in the garden (with simulated growth tick)
router.get('/', async (req, res) => {
  try {
    const plants = await db.getPlants();
    const updatedPlants = [];
    
    for (const plant of plants) {
      const updated = await updatePlantGrowth(plant);
      if (updated) {
        updatedPlants.push(updated);
      } else {
        updatedPlants.push(plant);
      }
    }
    res.json(updatedPlants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to plant a new seed
router.post('/', async (req, res) => {
  try {
    const { catalogId, x, y, z } = req.body;
    if (!catalogId) {
      return res.status(400).json({ error: 'catalogId is required' });
    }
    
    // Check if user has unlocked this seed
    const user = await db.getUser();
    if (!user.unlockedSeeds.includes(catalogId)) {
      return res.status(403).json({ error: 'This seed is locked. Scan the plant to unlock it!' });
    }

    const newPlant = await db.createPlant({
      catalogId,
      x: x ?? 0,
      y: y ?? 0,
      z: z ?? 0
    });
    
    // Update initial update timestamp
    await db.updatePlant(newPlant.id || newPlant._id, { lastUpdatedAt: new Date() });
    
    // Deduct/Award level/XP for gardening
    await db.addXP(10);
    
    res.status(201).json(newPlant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to water a plant
router.post('/:id/water', async (req, res) => {
  try {
    const id = req.params.id;
    let plant = await db.getPlantById(id);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    // Run pending growth first
    plant = await updatePlantGrowth(plant);

    // Apply watering
    const updated = await db.updatePlant(id, {
      waterLevel: 100,
      lastWateredAt: new Date(),
      lastUpdatedAt: new Date()
    });

    await db.addXP(5);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to fertilize a plant
router.post('/:id/fertilize', async (req, res) => {
  try {
    const id = req.params.id;
    let plant = await db.getPlantById(id);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    // Run pending growth
    plant = await updatePlantGrowth(plant);

    // Apply fertilization
    const updated = await db.updatePlant(id, {
      fertilized: true,
      lastUpdatedAt: new Date()
    });

    await db.addXP(15);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST to harvest/remove a plant
router.post('/:id/harvest', async (req, res) => {
  try {
    const id = req.params.id;
    const plant = await db.getPlantById(id);
    if (!plant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    if (plant.growthStage !== 'Harvest') {
      // Just delete/remove it from garden if not ready
      await db.deletePlant(id);
      return res.json({ message: 'Plant removed from garden', harvested: false });
    }

    // Successful harvest! Award XP based on difficulty
    const species = await db.getSpeciesById(plant.catalogId);
    let xpBonus = 50;
    if (species?.difficulty === 'Medium') xpBonus = 100;
    if (species?.difficulty === 'Hard') xpBonus = 200;

    await db.addXP(xpBonus);
    await db.deletePlant(id);

    res.json({ 
      message: `Successfully harvested ${plant.name}! Awarded ${xpBonus} XP.`, 
      harvested: true, 
      xpBonus 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
