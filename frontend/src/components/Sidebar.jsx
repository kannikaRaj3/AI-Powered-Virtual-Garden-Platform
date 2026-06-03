import React from 'react';
import { LayoutDashboard, Flower2, ScanEye, BookOpen, Activity, RefreshCw } from 'lucide-react';

export default function Sidebar({ activeView, setActiveView, onReset }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'garden', name: '3D Garden', icon: Flower2 },
    { id: 'scanner', name: 'YOLOv5 Scanner', icon: ScanEye },
    { id: 'encyclopedia', name: 'Encyclopedia', icon: BookOpen },
    { id: 'charts', name: 'Sensor Logs', icon: Activity }
  ];

  return (
    <div className="sidebar glass">
      <div className="logo-container">
        <Flower2 className="animate-float" size={28} color="#10b981" />
        <span className="logo-text">Florae 3D</span>
      </div>

      <ul className="nav-links">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li 
              key={item.id}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </li>
          );
        })}
      </ul>

      <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
        <button 
          onClick={onReset}
          className="nav-item"
          style={{ 
            width: '100%', 
            border: 'none', 
            background: 'transparent',
            textAlign: 'left',
            color: 'var(--text-muted)'
          }}
        >
          <RefreshCw size={16} />
          <span>Reset Garden</span>
        </button>
      </div>
    </div>
  );
}
