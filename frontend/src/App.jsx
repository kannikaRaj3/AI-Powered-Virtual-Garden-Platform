import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AIScanner from './components/AIScanner';
import Encyclopedia from './components/Encyclopedia';
import SensorCharts from './components/SensorCharts';
import PlantCard from './components/PlantCard';
import ChatBot from './components/ChatBot';
import GardenCanvas from './canvas/GardenCanvas';
import { api } from './services/api';
import { Sprout, HelpCircle } from 'lucide-react';
import './App.css';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  
  // App States
  const [user, setUser] = useState(null);
  const [plants, setPlants] = useState([]);
  const [scans, setScans] = useState([]);
  const [sensorLogs, setSensorLogs] = useState([]);
  const [catalog, setCatalog] = useState([]);
  
  // Selection States
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [selectedSeed, setSelectedSeed] = useState(null);
  const [activeEffect, setActiveEffect] = useState({ type: 'water', x: 0, z: 0, active: false });
  
  const [loading, setLoading] = useState(true);

  // Initial Data Fetch
  const fetchData = async () => {
    try {
      const [u, p, s, logs, cat] = await Promise.all([
        api.getUser(),
        api.getPlants(),
        api.getScans(),
        api.getSensorLogs(),
        api.getCatalog()
      ]);
      setUser(u);
      setPlants(p);
      setScans(s);
      setSensorLogs(logs);
      setCatalog(cat);
      
      // Keep selected plant updated with latest values
      if (selectedPlant) {
        const fresh = p.find(item => item.id === selectedPlant.id || item._id === selectedPlant._id);
        if (fresh) {
          setSelectedPlant(fresh);
        } else {
          setSelectedPlant(null);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Growth Polling Loop: refresh plants list every 5 seconds to show real-time growth
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const p = await api.getPlants();
        setPlants(p);
        
        // Refresh selected plant stats
        if (selectedPlant) {
          const fresh = p.find(item => item.id === selectedPlant.id || item._id === selectedPlant._id);
          if (fresh) {
            setSelectedPlant(fresh);
          }
        }
      } catch (err) {
        // Silent fail to avoid flooding logs
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedPlant]);

  // Periodic Telemetry Loop: refresh logs list every 30 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const logs = await api.getSensorLogs();
        setSensorLogs(logs);
      } catch (err) {
        // Silent fail
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Planting Action
  const handlePlantSeed = async (x, z) => {
    if (!selectedSeed) return;
    try {
      const newPlant = await api.plantSeed(selectedSeed, x, z);
      setPlants(prev => [...prev, newPlant]);
      setSelectedSeed(null);
      setSelectedPlant(newPlant);
      
      // Update XP & level status
      const u = await api.getUser();
      setUser(u);
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.error || 'Failed to plant seed');
    }
  };

  // Refresh stats after water/fertilize/harvest
  const handleActionComplete = async () => {
    try {
      const [u, p] = await Promise.all([api.getUser(), api.getPlants()]);
      setUser(u);
      setPlants(p);
      
      // Trigger R3F particles centered on the selected plant coordinates
      if (selectedPlant) {
        const fresh = p.find(item => item.id === selectedPlant.id || item._id === selectedPlant._id);
        if (fresh) {
          setSelectedPlant(fresh);
          // Trigger particle effect
          setActiveEffect({
            type: fresh.waterLevel === 100 ? 'water' : 'fertilize',
            x: fresh.x,
            z: fresh.z,
            active: true
          });
          
          // Disable animation after 1.5s
          setTimeout(() => {
            setActiveEffect(prev => ({ ...prev, active: false }));
          }, 1500);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Reset database/stats
  const handleReset = async () => {
    if (window.confirm('Are you sure you want to clear your garden, resets XP/Level and scan records?')) {
      setLoading(true);
      try {
        await api.resetUser();
        setSelectedPlant(null);
        setSelectedSeed(null);
        await fetchData();
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePollSensors = async () => {
    try {
      await api.pollSensors();
      const logs = await api.getSensorLogs();
      setSensorLogs(logs);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        background: 'var(--bg-deep)',
        color: 'var(--primary)',
        fontFamily: 'monospace',
        fontSize: '14px',
        letterSpacing: '2px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '3px solid rgba(16, 185, 129, 0.1)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'spin-slow 1s linear infinite',
          marginBottom: '16px'
        }}></div>
        SEEDING CLOUD GREENHOUSE...
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        onReset={handleReset}
      />

      {/* Main Container */}
      <div className="main-content">
        {/* Top Header */}
        <Header user={user} />

        {/* Tab Panel Render */}
        <div className="view-container">
          {activeView === 'dashboard' && (
            <Dashboard 
              user={user} 
              plants={plants} 
              scans={scans} 
              sensorLogs={sensorLogs} 
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'garden' && (
            <div className="garden-view-container">
              {/* Seed Inventory Overlay */}
              <div className="glass seed-selector-overlay">
                <h4 style={{ fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sprout size={16} color="var(--primary)" /> Seed Inventory
                </h4>
                <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                  Select seed, then click an empty grid circle in 3D garden:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                  {user.unlockedSeeds.map(seedId => {
                    const catalogPlant = catalog.find(item => item.id === seedId);
                    if (!catalogPlant) return null;
                    return (
                      <div 
                        key={seedId}
                        className={`seed-item ${selectedSeed === seedId ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedSeed(selectedSeed === seedId ? null : seedId);
                          setSelectedPlant(null); // Deselect plant during seed select
                        }}
                      >
                        <span>{catalogPlant.name}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Available</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3D R3F Garden */}
              <GardenCanvas 
                plants={plants}
                selectedPlant={selectedPlant}
                onSelectPlant={(p) => {
                  setSelectedPlant(p);
                  setSelectedSeed(null); // Clear active seed select
                }}
                selectedSeed={selectedSeed}
                onPlantSeed={handlePlantSeed}
                activeEffect={activeEffect}
                onDeselect={() => setSelectedPlant(null)}
              />

              {/* Selected Plant detail inspector overlay */}
              {selectedPlant && (
                <PlantCard 
                  plant={selectedPlant} 
                  onClose={() => setSelectedPlant(null)}
                  onActionComplete={handleActionComplete}
                />
              )}
            </div>
          )}

          {activeView === 'scanner' && (
            <AIScanner 
              user={user} 
              scans={scans} 
              catalog={catalog}
              onScanComplete={fetchData}
            />
          )}

          {activeView === 'encyclopedia' && (
            <Encyclopedia 
              catalog={catalog} 
              user={user}
            />
          )}

          {activeView === 'charts' && (
            <SensorCharts 
              sensorLogs={sensorLogs} 
              onPoll={handlePollSensors}
            />
          )}
        </div>
      </div>

      {/* Advisor chatbot widget */}
      <ChatBot activePlant={selectedPlant} />
    </div>
  );
}
