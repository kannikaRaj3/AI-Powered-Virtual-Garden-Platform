import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity, RefreshCw, Thermometer, Sun, Droplet } from 'lucide-react';

export default function SensorCharts({ sensorLogs, onPoll }) {
  const [polling, setPolling] = useState(false);

  const handlePoll = async () => {
    setPolling(true);
    try {
      await onPoll();
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setPolling(false), 800);
    }
  };

  // Format data for chart
  const chartData = sensorLogs.map(log => ({
    time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    Moisture: log.soilMoisture,
    Light: log.ambientLight,
    Temperature: log.temperature
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
            Environmental Sensor Streams
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Real-time analytics of your smart greenhouse and soil probes.
          </p>
        </div>
        <button 
          onClick={handlePoll} 
          disabled={polling}
          className="glass glass-interactive"
          style={{ 
            padding: '12px 18px', 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            color: 'var(--primary)',
            background: 'rgba(16, 185, 129, 0.05)',
            border: '1px solid var(--border-glow)',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          <RefreshCw size={16} className={polling ? 'animate-spin' : ''} style={{ animation: polling ? 'spin-slow 1s linear infinite' : '' }} />
          <span>Poll Sensor Probes</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        {/* Soil Moisture Chart */}
        <div className="glass chart-card">
          <h3 className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#06b6d4' }}>
            <Droplet size={18} /> Soil Moisture History (%)
          </h3>
          <div style={{ width: '100%', height: '260px', marginTop: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" domain={[0, 100]} fontSize={11} />
                <Tooltip 
                  contentStyle={{ background: 'var(--bg-surface-solid)', borderColor: 'var(--border-light)' }} 
                  labelStyle={{ color: 'var(--text-secondary)' }}
                />
                <Line type="monotone" dataKey="Moisture" stroke="#06b6d4" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sunlight & Temperature charts in columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Temperature */}
          <div className="glass chart-card" style={{ height: '320px' }}>
            <h3 className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}>
              <Thermometer size={18} /> Ambient Temperature (°C)
            </h3>
            <div style={{ width: '100%', height: '220px', marginTop: '16px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} />
                  <YAxis stroke="var(--text-muted)" domain={[10, 40]} fontSize={10} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-surface-solid)', borderColor: 'var(--border-light)' }} 
                    labelStyle={{ color: 'var(--text-secondary)' }}
                  />
                  <Line type="monotone" dataKey="Temperature" stroke="#ef4444" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sunlight */}
          <div className="glass chart-card" style={{ height: '320px' }}>
            <h3 className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b' }}>
              <Sun size={18} /> Sunlight Intensity (Lux)
            </h3>
            <div style={{ width: '100%', height: '220px', marginTop: '16px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} />
                  <YAxis stroke="var(--text-muted)" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-surface-solid)', borderColor: 'var(--border-light)' }} 
                    labelStyle={{ color: 'var(--text-secondary)' }}
                  />
                  <Line type="monotone" dataKey="Light" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
