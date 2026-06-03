import React, { useState } from 'react';
import { Droplet, Sparkles, Trophy, Trash2, X, Heart } from 'lucide-react';
import { api } from '../services/api';

export default function PlantCard({ plant, onClose, onActionComplete }) {
  const [loadingAction, setLoadingAction] = useState(null);

  const handleWater = async () => {
    setLoadingAction('water');
    try {
      await api.waterPlant(plant.id || plant._id);
      onActionComplete();
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleFertilize = async () => {
    setLoadingAction('fertilize');
    try {
      await api.fertilizePlant(plant.id || plant._id);
      onActionComplete();
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleHarvest = async () => {
    setLoadingAction('harvest');
    try {
      await api.harvestPlant(plant.id || plant._id);
      onActionComplete();
      onClose(); // Deselect after harvesting
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAction(null);
    }
  };

  // Determine health color
  const getHealthColor = (h) => {
    if (h > 70) return 'var(--primary)';
    if (h > 30) return 'var(--accent-dry)';
    return 'var(--accent-danger)';
  };

  // Determine moisture color
  const getMoistureColor = (m) => {
    if (m > 60) return '#06b6d4';
    if (m > 20) return '#34d399';
    return 'var(--accent-dry)';
  };

  const isReadyToHarvest = plant.growthStage === 'Harvest';

  return (
    <div className="glass plant-card-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <span style={{ 
            fontSize: '9px', 
            fontWeight: 'bold', 
            background: 'rgba(255,255,255,0.05)', 
            padding: '2px 6px', 
            borderRadius: '4px',
            textTransform: 'uppercase'
          }}>
            Slot Grid Spot
          </span>
          <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '20px', fontWeight: '800', marginTop: '4px' }}>
            {plant.name}
          </h3>
          <h4 style={{ fontSize: '11px', fontStyle: 'italic', color: 'var(--text-muted)' }}>
            {plant.scientificName}
          </h4>
        </div>
        <button 
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px' }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Stats Block */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Growth Progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Growth: **{plant.growthStage}**</span>
            <span style={{ fontWeight: 'bold' }}>{plant.growthPercent}%</span>
          </div>
          <div className="plant-progress-bar">
            <div 
              className="plant-progress-fill" 
              style={{ 
                width: `${plant.growthPercent}%`, 
                background: isReadyToHarvest ? 'var(--accent-flower)' : 'linear-gradient(90deg, var(--primary), var(--secondary))' 
              }}
            ></div>
          </div>
        </div>

        {/* Moisture Stat */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <Droplet size={16} color={getMoistureColor(plant.waterLevel)} />
            <span>Soil Moisture</span>
          </div>
          <span style={{ fontWeight: 'bold', color: getMoistureColor(plant.waterLevel) }}>{plant.waterLevel}%</span>
        </div>

        {/* Health Stat */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <Heart size={16} color={getHealthColor(plant.health)} />
            <span>Vigour Health</span>
          </div>
          <span style={{ fontWeight: 'bold', color: getHealthColor(plant.health) }}>{plant.health}%</span>
        </div>

        {/* Fertilized indicator */}
        {plant.fertilized && (
          <div style={{ 
            fontSize: '11px', 
            color: 'var(--accent-flower)', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px',
            background: 'rgba(236, 72, 153, 0.05)',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1px solid rgba(236, 72, 153, 0.15)',
            fontWeight: '600'
          }}>
            <Sparkles size={12} />
            <span>Greenhouse Fertilizer active (2x Growth Speed!)</span>
          </div>
        )}
      </div>

      {/* Action Buttons belt */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={handleWater}
            disabled={loadingAction !== null || plant.waterLevel >= 95}
            className="glass"
            style={{ 
              flex: 1, 
              padding: '12px', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '6px',
              cursor: plant.waterLevel >= 95 ? 'not-allowed' : 'pointer',
              color: '#000',
              fontWeight: '700',
              fontSize: '13px',
              border: 'none',
              background: plant.waterLevel >= 95 ? 'var(--text-muted)' : 'var(--primary)'
            }}
          >
            <Droplet size={14} />
            <span>{plant.waterLevel >= 95 ? 'Hydrated' : 'Water (Can)'}</span>
          </button>

          <button 
            onClick={handleFertilize}
            disabled={loadingAction !== null || plant.fertilized}
            className="glass glass-interactive"
            style={{ 
              flex: 1, 
              padding: '12px', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '6px',
              cursor: plant.fertilized ? 'not-allowed' : 'pointer',
              color: 'var(--text-primary)',
              fontWeight: '700',
              fontSize: '13px',
              border: '1px solid var(--border-light)',
              background: plant.fertilized ? 'rgba(255,255,255,0.03)' : 'rgba(236, 72, 153, 0.1)'
            }}
          >
            <Sparkles size={14} color="var(--accent-flower)" />
            <span>Feed NPK</span>
          </button>
        </div>

        {isReadyToHarvest ? (
          <button 
            onClick={handleHarvest}
            disabled={loadingAction !== null}
            className="glass animate-glow"
            style={{ 
              padding: '14px', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              color: '#000',
              fontWeight: '800',
              fontSize: '14px',
              border: 'none',
              background: 'linear-gradient(135deg, var(--accent-flower), var(--secondary))'
            }}
          >
            <Trophy size={16} />
            <span>Harvest Mature Plant</span>
          </button>
        ) : (
          <button 
            onClick={handleHarvest} // in this case it acts as "Remove/Dig up"
            disabled={loadingAction !== null}
            className="glass"
            style={{ 
              padding: '10px', 
              borderRadius: '12px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              color: 'var(--accent-danger)',
              fontWeight: '600',
              fontSize: '12px',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              background: 'rgba(239, 68, 68, 0.05)'
            }}
          >
            <Trash2 size={13} />
            <span>Discard Plant</span>
          </button>
        )}
      </div>
    </div>
  );
}
