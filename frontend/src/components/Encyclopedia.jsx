import React, { useState } from 'react';
import { Search, Lock, ShieldAlert, ShieldCheck, Sun, Droplet } from 'lucide-react';

export default function Encyclopedia({ catalog, user }) {
  const [search, setSearch] = useState('');

  const unlockedSeeds = user?.unlockedSeeds || [];

  const filteredCatalog = catalog.filter(plant => 
    plant.name.toLowerCase().includes(search.toLowerCase()) ||
    plant.scientificName.toLowerCase().includes(search.toLowerCase()) ||
    plant.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
          Greenhouse Botanical Catalog
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Review requirements, watering timers, and pet toxicity profiles for 20+ species.
        </p>
      </div>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} size={18} />
        <input 
          type="text" 
          placeholder="Search species by common name, botanical name, or taxonomy..."
          className="encyclopedia-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '48px', width: '100%', maxWidth: '100%', marginBottom: 0 }}
        />
      </div>

      <div className="encyclopedia-grid">
        {filteredCatalog.map(plant => {
          const isUnlocked = unlockedSeeds.includes(plant.id);
          
          return (
            <div key={plant.id} className="glass catalog-card" style={{ minHeight: '260px' }}>
              {!isUnlocked && (
                <div className="catalog-lock-overlay">
                  <Lock size={28} color="var(--text-muted)" />
                  <span style={{ fontSize: '13px', fontWeight: '600', textAlign: 'center', padding: '0 16px' }}>
                    Locked Seed
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '0 20px', marginTop: '4px' }}>
                    Perform a YOLOv5 scan on this plant to unlock its seed.
                  </span>
                </div>
              )}

              <div>
                <span style={{ 
                  fontSize: '10px', 
                  fontWeight: 'bold', 
                  color: plant.difficulty === 'Easy' ? 'var(--primary)' : plant.difficulty === 'Medium' ? 'var(--secondary)' : 'var(--accent-flower)',
                  background: plant.difficulty === 'Easy' ? 'rgba(16, 185, 129, 0.08)' : plant.difficulty === 'Medium' ? 'rgba(6, 182, 212, 0.08)' : 'rgba(236, 72, 153, 0.08)',
                  padding: '2px 8px',
                  borderRadius: '99px',
                  textTransform: 'uppercase'
                }}>
                  {plant.difficulty}
                </span>
                <h3 style={{ fontFamily: 'var(--font-outfit)', fontSize: '18px', fontWeight: '700', marginTop: '8px' }}>
                  {plant.name}
                </h3>
                <h4 style={{ fontSize: '12px', fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {plant.scientificName}
                </h4>
              </div>

              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: '8px 0' }}>
                {plant.description}
              </p>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                    <Droplet size={12} color="#06b6d4" /> Water Interval
                  </span>
                  <span style={{ fontWeight: '500' }}>Every {plant.waterInterval} days</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                    <Sun size={12} color="#f59e0b" /> Light Mode
                  </span>
                  <span style={{ fontWeight: '500' }}>{plant.sunlight}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                    {plant.toxicToPets ? <ShieldAlert size={12} color="var(--accent-dry)" /> : <ShieldCheck size={12} color="var(--primary)" />}
                    Pet Safety
                  </span>
                  <span style={{ 
                    fontWeight: '700', 
                    fontSize: '11px',
                    color: plant.toxicToPets ? 'var(--accent-dry)' : 'var(--primary)' 
                  }}>
                    {plant.toxicToPets ? 'TOXIC' : 'SAFE'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
