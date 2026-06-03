import express from 'express';
import { db } from '../models/database.js';

const router = express.Router();

// POST query to chatbot
router.post('/', async (req, res) => {
  try {
    const { message, plantId } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message query is required' });
    }

    const lowerMessage = message.toLowerCase();
    const catalog = await db.getCatalog();
    let targetSpecies = null;

    // 1. Identify which species is being referred to in the message
    for (const species of catalog) {
      const nameParts = species.name.toLowerCase().split(' ');
      const match = nameParts.some(part => part.length > 3 && lowerMessage.includes(part)) || lowerMessage.includes(species.id);
      if (match) {
        targetSpecies = species;
        break;
      }
    }

    // 2. If no species mentioned in message, fall back to active plant context if available
    if (!targetSpecies && plantId) {
      const activePlant = await db.getPlantById(plantId);
      if (activePlant) {
        targetSpecies = await db.getSpeciesById(activePlant.catalogId);
      }
    }

    let reply = '';

    // 3. Response routing logic based on keywords and matching species
    if (targetSpecies) {
      const name = targetSpecies.name;

      if (lowerMessage.includes('water') || lowerMessage.includes('thirst') || lowerMessage.includes('dry') || lowerMessage.includes('drown')) {
        reply = `💧 **Watering ${name}:** ${targetSpecies.careInstructions}. It prefers an ideal soil moisture of around **${targetSpecies.idealMoisture}%**. Generally, you should water it every **${targetSpecies.waterInterval} days**. Make sure its pot has drainage holes to prevent soggy roots.`;
      } 
      else if (lowerMessage.includes('light') || lowerMessage.includes('sun') || lowerMessage.includes('shade') || lowerMessage.includes('dark')) {
        let lightText = '';
        if (targetSpecies.sunlight === 'Direct') {
          lightText = 'needs direct, hot sunlight for at least 6 hours daily. Place it right by a south-facing window.';
        } else if (targetSpecies.sunlight === 'Partial') {
          lightText = 'thrives in bright, indirect light. Harsh afternoon sun can scorch its leaves, but low light will slow its growth.';
        } else {
          lightText = 'is highly tolerant of low-light conditions. It will do fine in dark rooms, office fluorescent lights, or north windows.';
        }
        reply = `☀️ **Sunlight Requirements for ${name}:** It needs **${targetSpecies.sunlight} sunlight**. Specifically, it ${lightText}`;
      } 
      else if (lowerMessage.includes('toxic') || lowerMessage.includes('cat') || lowerMessage.includes('dog') || lowerMessage.includes('pet') || lowerMessage.includes('poison')) {
        if (targetSpecies.toxicToPets) {
          reply = `⚠️ **Pet Toxicity Warning:** Yes, the **${name}** is **toxic to dogs and cats**. It contains compounds (like calcium oxalate crystals or saponins) that cause oral irritation, drooling, and vomiting. Keep it out of reach! Pet-safe alternatives include *Spider Plants* and *Boston Ferns*.`;
        } else {
          reply = `✅ **Pet Safety:** Good news! The **${name}** is **non-toxic and safe for pets** (dogs and cats). You don't have to worry if your furry friends chew on a leaf, though it's still best to keep it out of reach to protect the plant!`;
        }
      } 
      else if (lowerMessage.includes('soil') || lowerMessage.includes('repot') || lowerMessage.includes('potting') || lowerMessage.includes('fertil')) {
        reply = `🌱 **Soil & Feeding for ${name}:** Prefers well-draining soil. Succulents like Aloe require sandier grit, whereas plants like Monsteras appreciate extra perlite and peat moss. During the active growth season, fertilizing every 4 weeks will double its growth rate!`;
      } 
      else if (lowerMessage.includes('propagate') || lowerMessage.includes('cutting') || lowerMessage.includes('grow')) {
        reply = `✂️ **Propagation of ${name}:** Most climbing plants (like Pothos and Monsteras) propagate easily via stem cuttings placed in water or damp soil—just make sure your cutting has a 'node'. Rosette succulents (like Echeveria) propagate from single leaf pullings laid on soil.`;
      } 
      else {
        reply = `🌿 **About the ${name} (${targetSpecies.scientificName}):** ${targetSpecies.description} It has a care difficulty rating of **${targetSpecies.difficulty}**, prefers temperatures of **${targetSpecies.temperature}**, and a **${targetSpecies.humidity}** humidity level. Let me know if you want to know about its watering, sunlight, or toxicity!`;
      }
    } 
    // General garden / chatbot topics
    else {
      if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || lowerMessage.includes('help')) {
        reply = `👋 **Hello! I am Florae, your AI Botanical Care Guide.** I can help you manage your virtual garden, give watering advice, check pet toxicity, or explain growth stages. 
        
Try asking me something like:
- *"How often do I water my Monstera?"*
- *"Is the Snake Plant safe for cats?"*
- *"What kind of light does Aloe Vera need?"*`;
      } 
      else if (lowerMessage.includes('toxic') || lowerMessage.includes('pet') || lowerMessage.includes('cat') || lowerMessage.includes('dog')) {
        reply = `🐾 **Pet Toxicity Advice:** Many popular houseplants like Monsteras, ZZ Plants, and Snake Plants are toxic to pets. If you have cats or dogs, I recommend planting safe alternatives:
- **Spider Plant** 🌿 (Non-toxic)
- **Boston Fern** 🌿 (Non-toxic)
- **Cast Iron Plant** 🌿 (Non-toxic)
- **Calathea Peacock** 🦚 (Non-toxic)
        
Ask me about a specific plant to see if it is safe!`;
      }
      else if (lowerMessage.includes('how to play') || lowerMessage.includes('instructions') || lowerMessage.includes('grow') || lowerMessage.includes('water')) {
        reply = `🎮 **How to grow your 3D Garden:**
1. **Scan Plants** in the YOLOv5 AI Scanner to unlock new seeds and earn XP.
2. **Plant Seeds** by selecting an unlocked seed from the Inventory, then clicking any slot on the 3D garden grid.
3. **Select a Plant** in the 3D scene to inspect its details (soil moisture, health, growth stage).
4. **Water and Fertilize** using the floating toolbelt. Fertilizer doubles the plant's growth speed.
5. **Harvest** the plant once it reaches 100% (Harvest stage) to claim major XP and clear the slot for new seeds!`;
      }
      else {
        reply = `🔍 **I'm here to help with your garden!** I didn't recognize a specific plant in your message. You can ask me about plant watering intervals, sun requirements, or toxicity. For example: *"Is Snake Plant toxic to pets?"* or *"Tell me about peace lily light requirements."*`;
      }
    }

    res.json({ reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
