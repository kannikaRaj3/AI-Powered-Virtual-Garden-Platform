import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { db } from '../models/database.js';

const router = express.Router();

// Configure Multer for uploads
const uploadDir = path.resolve('uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
  }
});

// GET Scan History
router.get('/', async (req, res) => {
  try {
    const scans = await db.getScans();
    res.json(scans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Run a simulated YOLOv5 detection on an image filename
async function simulateYOLOv5(filename) {
  const catalog = await db.getCatalog();
  const lowerName = filename.toLowerCase();

  // Try to find a keyword match in the filename
  let matchedSpecies = catalog.find(item => 
    lowerName.includes(item.id) || 
    lowerName.includes(item.name.toLowerCase().replace(/\s+/g, '_')) ||
    lowerName.includes(reqSpeciesId(item.id))
  );

  function reqSpeciesId(id) {
    return id.replace('_', '');
  }

  // Fallback to random species if no match
  if (!matchedSpecies) {
    const randomIndex = Math.floor(Math.random() * catalog.length);
    matchedSpecies = catalog[randomIndex];
  }

  // Generate plausible bounding boxes
  // Coordinates are expressed in percentages (0-100) for clean frontend scaling
  const boundingBoxes = [
    { x: 15, y: 10, width: 70, height: 80 },
    { x: 25, y: 15, width: 50, height: 75 },
    { x: 10, y: 20, width: 80, height: 70 },
    { x: 20, y: 5, width: 60, height: 90 }
  ];
  
  const box = boundingBoxes[Math.floor(Math.random() * boundingBoxes.length)];
  const confidence = parseFloat((0.82 + Math.random() * 0.17).toFixed(3)); // 82% to 99%

  return {
    speciesId: matchedSpecies.id,
    speciesName: matchedSpecies.name,
    confidence,
    boundingBox: box
  };
}

// POST: Upload plant image for simulated YOLOv5 scanning
router.post('/scan-upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an image file.' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const result = await simulateYOLOv5(req.file.originalname || req.file.filename);
    
    // Save to scan database
    const scan = await db.createScan({
      imageUrl,
      fileName: req.file.originalname,
      speciesId: result.speciesId,
      speciesName: result.speciesName,
      confidence: result.confidence,
      boundingBox: result.boundingBox
    });

    res.status(201).json(scan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST: Scan preset demo image (no upload required)
router.post('/scan-preset', async (req, res) => {
  try {
    const { speciesId } = req.body;
    if (!speciesId) {
      return res.status(400).json({ error: 'speciesId is required for preset scanning.' });
    }

    const species = await db.getSpeciesById(speciesId);
    if (!species) {
      return res.status(404).json({ error: 'Selected plant species not found in catalog.' });
    }

    const imageUrl = `/images/presets/${speciesId}.jpg`;
    
    // Bounding box for preset
    const boundingBox = { x: 20, y: 15, width: 60, height: 70 };
    const confidence = parseFloat((0.92 + Math.random() * 0.07).toFixed(3)); // 92% to 99%

    const scan = await db.createScan({
      imageUrl,
      fileName: `${species.name} Preset`,
      speciesId: species.id,
      speciesName: species.name,
      confidence,
      boundingBox
    });

    res.status(201).json(scan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
