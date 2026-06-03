# Florae 3D — AI-Powered Virtual Garden Platform

An immersive, full-stack virtual garden application combining 3D plant placement and growth simulation, custom environmental telemetry graphs, a simulated YOLOv5-powered computer vision scanning pipeline, and an interactive plant-care chatbot.

---

## 🛠️ Technology Stack

- **Frontend**: React.js, Three.js, React Three Fiber (R3F), React Three Drei, Recharts (analytics charts), Lucide React (icons), Vanilla Glassmorphic CSS.
- **Backend**: Node.js, Express.js, Multer (image uploads).
- **Database**: MongoDB (via Mongoose) with an automatic **local JSON-file database fallback** for offline execution without setup.
- **AI Computer Vision Pipeline**: YOLOv5 plant scanner simulation with canvas bounding box overlay tracking.

---

## ⚙️ Project Structure

```
virtual-garden/
├── backend/
│   ├── config/db.js          # Mongoose connections + fallback triggers
│   ├── data/catalog.json     # 21 plant species care registry
│   ├── models/database.js    # Unified database layer (Mongoose or local JSON)
│   ├── routes/               # API endpoints (scans, chatbot, plants, sensors)
│   └── server.js             # Express API entry
├── frontend/
│   ├── src/canvas/           # Three.js/R3F scene, 3D plants, particle effects
│   ├── src/components/       # UI panels (dashboard, charts, chatbot, inspector)
│   └── src/App.jsx           # State coordinator and view controller
├── start.ps1                 # Easy double-click PowerShell launcher for Windows
└── readme.md                 # Documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (tested on `v24.14.1`)

### Installation & Run

1. Open PowerShell inside the root `virtual-garden` directory.
2. Run the launcher script:
   ```powershell
   ./start.ps1
   ```
   *Note: This script will spawn two separate background terminal windows—one running the Backend API on port `5000` and another running the Frontend on port `3000`.*
3. Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 🎮 How to Play & Test

1. **YOLOv5 Scanner**: Navigate to the **YOLOv5 Scanner** tab. Drag-and-drop a plant photo or click any of the seed presets (e.g., *Monstera*, *Snake Plant*). Watch the horizontal laser line analyze the feed and render a red bounding box identifying the plant and confidence score. This adds the plant to your history and unlocks its seed in your inventory!
2. **Encyclopedia**: Browse the **Encyclopedia** tab. Locked seeds are greyed out until scanned. Once scanned, you can read their watering intervals, lighting modes, and pet toxicity profiles.
3. **3D Garden**: Go to the **3D Garden** tab. Select an unlocked seed from the left inventory, and click any empty circle on the 3D grid plate.
4. **Plant Inspector**: Click on any of your planted 3D crops to open the info card on the right. You can inspect its real-time growth progress (which grows taller in front of your eyes!), hydration levels, and health.
5. **Watering & NPK Feeding**: Select the **Water** or **NPK** tools in the inspector. Watch falling water drops or glowing sparkles rise around the plant using our 3D particle systems. Watering restores soil moisture; fertilizing activates a 2x growth speed boost!
6. **Harvesting**: Once a plant reaches **100% (Harvest Stage)**, the Harvest button unlocks. Click it to gather your crop, claim major XP, and level up!
7. **Sensor Logs & Graphs**: Switch to the **Sensor Logs** tab to view historic charts tracking soil moisture, temperatures, and light levels in your greenhouse. Click **Poll Sensor Probes** to query real-time changes!
8. **Chatbot Advisor**: Tap the floating leaf button in the bottom right corner. Ask Florae anything about care requirements: *"How do I water my Snake Plant?"*, *"Is Monstera toxic to cats?"*, or *"How do I play?"*.
