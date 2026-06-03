import React, { useState, useRef } from 'react';
import { Camera, Upload, History, Award, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AIScanner({ user, scans, catalog, onScanComplete }) {
  const [dragActive, setDragActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const fileInputRef = useRef(null);

  // List of species we have presets for in the UI
  const presetOptions = [
    { id: 'monstera', name: 'Monstera' },
    { id: 'snake_plant', name: 'Snake Plant' },
    { id: 'aloe_vera', name: 'Aloe Vera' },
    { id: 'fiddle_leaf_fig', name: 'Fiddle Fig' },
    { id: 'peace_lily', name: 'Peace Lily' },
    { id: 'zz_plant', name: 'ZZ Plant' },
    { id: 'calathea', name: 'Calathea' }
  ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processScanUpload(file);
    }
  };

  const handleFileInput = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processScanUpload(file);
    }
  };

  const processScanUpload = async (file) => {
    setScanning(true);
    setScanResult(null);
    setImageUrl(URL.createObjectURL(file));

    // Simulate network YOLOv5 latency
    setTimeout(async () => {
      try {
        const result = await api.scanUpload(file);
        setScanResult(result);
        onScanComplete();
      } catch (err) {
        console.error(err);
      } finally {
        setScanning(false);
      }
    }, 2000);
  };

  const triggerPresetScan = async (speciesId) => {
    setScanning(true);
    setScanResult(null);
    
    // We display a mock placeholder box on a solid greenhouse image background or color
    setImageUrl(`/images/presets/${speciesId}.jpg`);

    // Simulate network YOLOv5 latency
    setTimeout(async () => {
      try {
        const result = await api.scanPreset(speciesId);
        setScanResult(result);
        onScanComplete();
      } catch (err) {
        console.error(err);
      } finally {
        setScanning(false);
      }
    }, 2000);
  };

  return (
    <div className="scanner-layout">
      {/* Scanner View Area */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-outfit)', fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
            YOLOv5 Neural Object Scanner
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Feed plant images to the computer vision model to identify species and unlock planting seeds.
          </p>
        </div>

        <div className="glass scan-box-panel" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {scanning && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '3px',
              background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
              boxShadow: '0 0 10px var(--primary), 0 0 20px var(--primary)',
              animation: 'yolo-sweep 2s ease-in-out infinite',
              zIndex: 3
            }}></div>
          )}

          <style>{`
            @keyframes yolo-sweep {
              0% { top: 0%; }
              50% { top: 100%; }
              100% { top: 0%; }
            }
          `}</style>

          {imageUrl ? (
            <div className="preview-wrapper">
              {/* If using presets, render a color gradient container or actual image */}
              <img 
                src={imageUrl} 
                className="scanned-img" 
                alt="Upload preview"
                onError={(e) => {
                  // Fallback if preset image doesn't exist on disk yet
                  e.target.style.display = 'none';
                  e.target.parentNode.style.width = '340px';
                  e.target.parentNode.style.height = '340px';
                  e.target.parentNode.style.background = 'linear-gradient(135deg, #111e17, #070d0a)';
                  e.target.parentNode.style.display = 'flex';
                  e.target.parentNode.style.alignItems = 'center';
                  e.target.parentNode.style.justifyContent = 'center';
                  e.target.parentNode.innerHTML = `<span style="color:var(--text-secondary);font-size:12px;font-family:monospace;">Neural Feed Active...</span>`;
                }}
              />

              {scanning && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0, width: '100%', height: '100%',
                  background: 'rgba(0,0,0,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  color: 'var(--primary)',
                  letterSpacing: '1px'
                }}>
                  RUNNING YOLOv5 INFERENCE...
                </div>
              )}

              {scanResult && !scanning && (
                <div 
                  className="yolo-bounding-box"
                  style={{
                    left: `${scanResult.boundingBox.x}%`,
                    top: `${scanResult.boundingBox.y}%`,
                    width: `${scanResult.boundingBox.width}%`,
                    height: `${scanResult.boundingBox.height}%`
                  }}
                >
                  <span className="yolo-label">
                    {scanResult.speciesName} ({(scanResult.confidence * 100).toFixed(1)}%)
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div 
              className={`drag-drop-zone ${dragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <Upload size={48} color="var(--primary)" style={{ marginBottom: '16px', opacity: 0.7 }} />
              <p style={{ fontWeight: '600', fontSize: '15px' }}>Drag & drop any plant photo here</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Supports JPEG, PNG, or WebP up to 5MB
              </p>
              <button className="glass" style={{
                marginTop: '16px',
                padding: '8px 16px',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--primary)',
                background: 'rgba(255,255,255,0.02)',
                cursor: 'pointer'
              }}>
                Browse Files
              </button>
            </div>
          )}

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileInput} 
            style={{ display: 'none' }} 
            accept="image/*" 
          />

          {scanResult && !scanning && (
            <div className="glass" style={{
              marginTop: '20px',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(16, 185, 129, 0.08)',
              borderColor: 'var(--border-glow)'
            }}>
              <CheckCircle size={18} color="var(--primary)" />
              <div style={{ fontSize: '13px' }}>
                Successfully identified **{scanResult.speciesName}**! Seed added to seed-stock.
                {!user.scannedPlants.includes(scanResult.speciesId) ? (
                  <span style={{ color: 'var(--accent-flower)', fontWeight: 'bold', marginLeft: '6px' }}>
                    +100 XP New Unlock!
                  </span>
                ) : (
                  <span style={{ color: 'var(--primary)', fontWeight: 'bold', marginLeft: '6px' }}>
                    +25 XP!
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Preset Simulators for Quick Testing */}
        <div className="glass" style={{ padding: '20px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Camera size={16} color="var(--secondary)" /> Simulate Test Feed Presets
          </h4>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            No plant image handy? Click a seed preset below to feed a demo capture directly to the pipeline.
          </p>
          <div className="preset-selector-row">
            {presetOptions.map(p => (
              <div 
                key={p.id} 
                className="preset-card"
                onClick={() => triggerPresetScan(p.id)}
              >
                <span style={{ fontSize: '20px' }}>🌱</span>
                <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)' }}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scan Log History Sidebar */}
      <div className="glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', maxHeight: '680px' }}>
        <h3 className="card-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <History size={18} /> Model Scan History
        </h3>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {scans.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--text-muted)',
              fontSize: '13px'
            }}>
              No scans recorded yet.
            </div>
          ) : (
            scans.map((scan, i) => (
              <div key={i} style={{
                padding: '12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-light)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.1))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px'
                }}>
                  🌿
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: '700', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {scan.speciesName}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Confidence: {(scan.confidence * 100).toFixed(1)}%
                  </p>
                </div>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                  {new Date(scan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
