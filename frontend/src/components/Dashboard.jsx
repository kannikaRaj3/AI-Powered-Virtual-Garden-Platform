import React from 'react';
import { Sprout, Trophy, Camera, Droplets, Sun, Thermometer, ChevronRight, AlertTriangle } from 'lucide-react';

export default function Dashboard({ user, plants, scans, sensorLogs, setActiveView }) {
  // Compute dashboard metrics
  const activeCount = plants.length;
  const unlockedCount = user?.unlockedSeeds?.length || 0;
  const scansCount = scans.length;
  
  // Calculate average health
  const avgHealth = activeCount > 0 
    ? Math.floor(plants.reduce((sum, p) => sum + (p.health ?? 100), 0) / activeCount) 
    : 100;

  // Get latest sensor logs
  const latestLog = sensorLogs && sensorLogs.length > 0 
    ? sensorLogs[sensorLogs.length - 1] 
    : { soilMoisture: 45, ambientLight: 400, temperature: 22 };

  // Calculate care notifications
  const alerts = [];
  plants.forEach(p => {
    if (p.waterLevel < 20) {
      alerts.push({
        id: `alert_dry_${p.id || p._id}`,
        type: 'danger',
        message: `⚠️ **${p.name}** is extremely dry (${p.waterLevel}% moisture). Water it in the 3D Garden!`,
        plantId: p.id || p._id
      });
    } else if (p.growthStage === 'Harvest') {
      alerts.push({
        id: `alert_harvest_${p.id || p._id}`,
        type: 'success',
        message: `🌟 **${p.name}** is ready to harvest! Open the 3D Garden to gather it.`,
        plantId: p.id || p._id
      });
    }
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
          Garden Command Center
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Monitor real-time sensor streams and automated computer vision status.
        </p>
      </div>

      {/* Stats Summary Grid */}
      <div className="dashboard-grid">
        <div className="glass stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)' }}>
            <Sprout size={24} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Active Plants</p>
            <p className="stat-val">{activeCount}</p>
          </div>
        </div>

        <div className="glass stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--secondary)' }}>
            <Trophy size={24} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Unlocked Seeds</p>
            <p className="stat-val">{unlockedCount} / 21</p>
          </div>
        </div>

        <div className="glass stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(236, 72, 153, 0.1)', color: 'var(--accent-flower)' }}>
            <Camera size={24} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>YOLOv5 Scans</p>
            <p className="stat-val">{scansCount}</p>
          </div>
        </div>

        <div className="glass stat-card">
          <div className="stat-icon-wrapper" style={{ 
            background: avgHealth < 40 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', 
            color: avgHealth < 40 ? 'var(--accent-danger)' : 'var(--primary)' 
          }}>
            <Droplets size={24} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Garden Health</p>
            <p className="stat-val" style={{ color: avgHealth < 40 ? 'var(--accent-danger)' : 'var(--primary)' }}>
              {avgHealth}%
            </p>
          </div>
        </div>
      </div>

      {/* Live Telemetry Sensors & Quick Action Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Live Telemetry Card */}
        <div className="glass" style={{ padding: '24px' }}>
          <h3 className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sun size={20} color="var(--primary)" /> Live Sensor Telemetry
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Thermometer color="#ef4444" size={20} />
                <span>Ambient Temp</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{latestLog.temperature}°C</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Sun color="#f59e0b" size={20} />
                <span>Solar Irradiance</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{latestLog.ambientLight} Lux</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Droplets color="#06b6d4" size={20} />
                <span>Soil Moisture (Avg)</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{latestLog.soilMoisture}%</span>
            </div>
          </div>
        </div>

        {/* Notifications and Alerts */}
        <div className="glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 className="card-header-title">Alerts & Care Directives</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, marginTop: '16px' }}>
            {alerts.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)' }}>
                <Sprout size={36} style={{ marginBottom: '12px', opacity: 0.4 }} />
                <p style={{ fontSize: '14px' }}>All systems nominal. Your plants are happy!</p>
              </div>
            ) : (
              alerts.slice(0, 3).map(alert => (
                <div 
                  key={alert.id}
                  style={{ 
                    padding: '12px 16px', 
                    borderRadius: '12px', 
                    background: alert.type === 'danger' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)',
                    border: `1px solid ${alert.type === 'danger' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer'
                  }}
                  onClick={() => setActiveView('garden')}
                >
                  <span style={{ fontSize: '13px' }}>
                    {alert.type === 'danger' ? '⚠️' : '🌟'} {alert.message.replace(/\*\*|⚠️|🌟/g, '')}
                  </span>
                  <ChevronRight size={16} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Guide Card to direct new users */}
      <div className="glass glass-interactive" style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setActiveView('scanner')}>
        <div>
          <h4 style={{ fontFamily: 'var(--font-outfit)', fontSize: '16px', fontWeight: '700', color: 'var(--primary)' }}>
            Expand Your Garden: Scan new plants
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Upload real plant pictures or select demo presets to test our YOLOv5 computer vision analyzer and unlock rare species!
          </p>
        </div>
        <div style={{ background: 'var(--primary)', color: '#000', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
          <Camera size={18} />
        </div>
      </div>
    </div>
  );
}
