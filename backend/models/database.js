import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { isMongoConnected } from '../config/db.js';

// Paths for JSON fallback
const dataDir = path.resolve('data');
const dbFilePath = path.join(dataDir, 'database.json');
const catalogFilePath = path.join(dataDir, 'catalog.json');

// Ensure directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// -------------------------------------------------------------
// MONGOOSE SCHEMAS & MODELS (For MongoDB Mode)
// -------------------------------------------------------------

const UserSchema = new mongoose.Schema({
  name: { type: String, default: 'Urban Gardener' },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  unlockedSeeds: { type: [String], default: ['monstera', 'snake_plant', 'aloe_vera'] },
  scannedPlants: { type: [String], default: [] }
});

const PlantSchema = new mongoose.Schema({
  catalogId: String,
  name: String,
  scientificName: String,
  x: Number,
  y: Number,
  z: Number,
  growthStage: { type: String, default: 'Seed' }, // Seed, Sprout, Veg, Flower, Harvest
  growthPercent: { type: Number, default: 0 },
  waterLevel: { type: Number, default: 50 }, // 0 to 100
  health: { type: Number, default: 100 }, // 0 to 100
  fertilized: { type: Boolean, default: false },
  lastWateredAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

const ScanSchema = new mongoose.Schema({
  imageUrl: String,
  fileName: String,
  speciesId: String,
  speciesName: String,
  confidence: Number,
  boundingBox: {
    x: Number,
    y: Number,
    width: Number,
    height: Number
  },
  timestamp: { type: Date, default: Date.now }
});

const SensorLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  soilMoisture: Number,
  ambientLight: Number,
  temperature: Number
});

let UserModel, PlantModel, ScanModel, SensorLogModel;

try {
  UserModel = mongoose.model('User', UserSchema);
  PlantModel = mongoose.model('Plant', PlantSchema);
  ScanModel = mongoose.model('Scan', ScanSchema);
  SensorLogModel = mongoose.model('SensorLog', SensorLogSchema);
} catch (e) {
  UserModel = mongoose.models.User;
  PlantModel = mongoose.models.Plant;
  ScanModel = mongoose.models.Scan;
  SensorLogModel = mongoose.models.SensorLog;
}

// -------------------------------------------------------------
// JSON FILE BACKEND HELPERS
// -------------------------------------------------------------

function loadCatalog() {
  try {
    if (fs.existsSync(catalogFilePath)) {
      const data = fs.readFileSync(catalogFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading catalog.json:', error.message);
  }
  return [];
}

const plantCatalogSeed = loadCatalog();

function loadJSONDB() {
  const defaultDB = {
    user: {
      name: 'Urban Gardener',
      level: 1,
      xp: 0,
      unlockedSeeds: ['monstera', 'snake_plant', 'aloe_vera'],
      scannedPlants: []
    },
    plants: [],
    scans: [],
    sensorLogs: []
  };

  try {
    if (!fs.existsSync(dbFilePath)) {
      // Seed default logs
      for (let i = 24; i >= 0; i--) {
        const time = new Date(Date.now() - i * 60 * 60 * 1000);
        defaultDB.sensorLogs.push({
          id: `log_${Date.now()}_${i}`,
          timestamp: time.toISOString(),
          soilMoisture: Math.floor(40 + Math.random() * 30),
          ambientLight: Math.floor(200 + Math.random() * 600),
          temperature: Math.floor(18 + Math.random() * 10)
        });
      }
      fs.writeFileSync(dbFilePath, JSON.stringify(defaultDB, null, 2), 'utf-8');
      return defaultDB;
    }
    const raw = fs.readFileSync(dbFilePath, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error loading JSON DB:', error.message);
    return defaultDB;
  }
}

function saveJSONDB(data) {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving JSON DB:', error.message);
  }
}

// -------------------------------------------------------------
// UNIFIED DATA ACCESS OBJECT (DAO) LAYER
// -------------------------------------------------------------

export const db = {
  // Catalog
  async getCatalog() {
    return plantCatalogSeed;
  },

  async getSpeciesById(id) {
    return plantCatalogSeed.find(p => p.id === id);
  },

  // User
  async getUser() {
    if (isMongoConnected()) {
      let user = await UserModel.findOne();
      if (!user) {
        user = await UserModel.create({});
      }
      return user;
    } else {
      const data = loadJSONDB();
      return data.user;
    }
  },

  async updateUser(updateData) {
    if (isMongoConnected()) {
      let user = await UserModel.findOne();
      if (!user) {
        user = new UserModel();
      }
      Object.assign(user, updateData);
      return await user.save();
    } else {
      const dbData = loadJSONDB();
      Object.assign(dbData.user, updateData);
      saveJSONDB(dbData);
      return dbData.user;
    }
  },

  async addXP(amount) {
    const user = await this.getUser();
    let xp = user.xp + amount;
    let level = user.level;
    
    // Simple level up formula: 100 XP per level
    const xpNeeded = level * 150;
    while (xp >= xpNeeded) {
      xp -= xpNeeded;
      level += 1;
    }
    
    return await this.updateUser({ xp, level });
  },

  // Plants in Garden
  async getPlants() {
    if (isMongoConnected()) {
      return await PlantModel.find().lean();
    } else {
      const data = loadJSONDB();
      return data.plants;
    }
  },

  async getPlantById(id) {
    if (isMongoConnected()) {
      return await PlantModel.findById(id).lean();
    } else {
      const data = loadJSONDB();
      return data.plants.find(p => p.id === id || p._id === id);
    }
  },

  async createPlant(plantData) {
    // Get plant info from catalog to populate scientificName and default waterLevel
    const catalogPlant = await this.getSpeciesById(plantData.catalogId);
    const finalData = {
      catalogId: plantData.catalogId,
      name: catalogPlant ? catalogPlant.name : 'Unknown Plant',
      scientificName: catalogPlant ? catalogPlant.scientificName : 'Unknown scientific name',
      x: plantData.x ?? 0,
      y: plantData.y ?? 0,
      z: plantData.z ?? 0,
      growthStage: 'Seed',
      growthPercent: 0,
      waterLevel: 60,
      health: 100,
      fertilized: false,
      lastWateredAt: new Date(),
      createdAt: new Date()
    };

    if (isMongoConnected()) {
      return await PlantModel.create(finalData);
    } else {
      const data = loadJSONDB();
      const newPlant = {
        id: `plant_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        _id: `plant_${Date.now()}_${Math.floor(Math.random() * 1000)}`, // standard key matching mongo
        ...finalData,
        lastWateredAt: finalData.lastWateredAt.toISOString(),
        createdAt: finalData.createdAt.toISOString()
      };
      data.plants.push(newPlant);
      saveJSONDB(data);
      return newPlant;
    }
  },

  async updatePlant(id, updateData) {
    if (isMongoConnected()) {
      return await PlantModel.findByIdAndUpdate(id, updateData, { new: true }).lean();
    } else {
      const data = loadJSONDB();
      const index = data.plants.findIndex(p => p.id === id || p._id === id);
      if (index !== -1) {
        data.plants[index] = {
          ...data.plants[index],
          ...updateData,
          // Format date if passed as object
          lastWateredAt: updateData.lastWateredAt instanceof Date ? updateData.lastWateredAt.toISOString() : (updateData.lastWateredAt ?? data.plants[index].lastWateredAt)
        };
        saveJSONDB(data);
        return data.plants[index];
      }
      return null;
    }
  },

  async deletePlant(id) {
    if (isMongoConnected()) {
      return await PlantModel.findByIdAndDelete(id).lean();
    } else {
      const data = loadJSONDB();
      const index = data.plants.findIndex(p => p.id === id || p._id === id);
      if (index !== -1) {
        const deleted = data.plants.splice(index, 1);
        saveJSONDB(data);
        return deleted[0];
      }
      return null;
    }
  },

  // Scans (YOLOv5 Scan History)
  async getScans() {
    if (isMongoConnected()) {
      return await ScanModel.find().sort({ timestamp: -1 }).lean();
    } else {
      const data = loadJSONDB();
      return data.scans.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
  },

  async createScan(scanData) {
    const finalData = {
      imageUrl: scanData.imageUrl ?? '',
      fileName: scanData.fileName ?? '',
      speciesId: scanData.speciesId ?? 'unknown',
      speciesName: scanData.speciesName ?? 'Unknown Plant',
      confidence: scanData.confidence ?? 0.0,
      boundingBox: scanData.boundingBox ?? { x: 0, y: 0, width: 0, height: 0 },
      timestamp: new Date()
    };

    // Auto-unlock seeds and track scans
    const user = await this.getUser();
    let userUpdates = {};
    
    if (!user.scannedPlants.includes(finalData.speciesId)) {
      userUpdates.scannedPlants = [...user.scannedPlants, finalData.speciesId];
      // Unlock the seed for this species so the user can plant it
      if (!user.unlockedSeeds.includes(finalData.speciesId) && finalData.speciesId !== 'unknown') {
        userUpdates.unlockedSeeds = [...user.unlockedSeeds, finalData.speciesId];
      }
      await this.updateUser(userUpdates);
      // Give bonus XP for new scan
      await this.addXP(100);
    } else {
      // Regular scan XP
      await this.addXP(25);
    }

    if (isMongoConnected()) {
      return await ScanModel.create(finalData);
    } else {
      const data = loadJSONDB();
      const newScan = {
        id: `scan_${Date.now()}`,
        _id: `scan_${Date.now()}`,
        ...finalData,
        timestamp: finalData.timestamp.toISOString()
      };
      data.scans.push(newScan);
      saveJSONDB(data);
      return newScan;
    }
  },

  // Sensor Logs
  async getSensorLogs(limit = 24) {
    if (isMongoConnected()) {
      return await SensorLogModel.find().sort({ timestamp: -1 }).limit(limit).lean();
    } else {
      const data = loadJSONDB();
      return data.sensorLogs.slice(-limit);
    }
  },

  async createSensorLog(logData) {
    const finalData = {
      timestamp: new Date(),
      soilMoisture: logData.soilMoisture,
      ambientLight: logData.ambientLight,
      temperature: logData.temperature
    };

    if (isMongoConnected()) {
      return await SensorLogModel.create(finalData);
    } else {
      const data = loadJSONDB();
      const newLog = {
        id: `log_${Date.now()}`,
        _id: `log_${Date.now()}`,
        ...finalData,
        timestamp: finalData.timestamp.toISOString()
      };
      data.sensorLogs.push(newLog);
      
      // Cap local logs at 100 records
      if (data.sensorLogs.length > 100) {
        data.sensorLogs.shift();
      }
      
      saveJSONDB(data);
      return newLog;
    }
  }
};
