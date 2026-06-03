import React from 'react';
import { Award } from 'lucide-react';

export default function Header({ user }) {
  if (!user) return null;

  // Level-up math matching backend: level * 150
  const xpNeeded = user.level * 150;
  const xpPercent = Math.min(100, Math.floor((user.xp / xpNeeded) * 100));

  return (
    <header className="header glass" style={{ borderRadius: '0 0 16px 16px', margin: '0 24px 0 0' }}>
      <div>
        <h1 style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-outfit)' }}>
          Welcome back, <span className="text-highlight">{user.name}</span>
        </h1>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Virtual Garden Care and AI Diagnostics
        </p>
      </div>

      <div className="user-profile-header">
        <div className="xp-container">
          <div className="xp-label-row">
            <span style={{ color: 'var(--text-secondary)' }}>Level {user.level}</span>
            <span style={{ color: 'var(--text-muted)' }}>{user.xp} / {xpNeeded} XP</span>
          </div>
          <div className="xp-bar-bg">
            <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }}></div>
          </div>
        </div>

        <div className="avatar">
          {user.name.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
