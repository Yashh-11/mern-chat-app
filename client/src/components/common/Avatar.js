import React from 'react';

/**
 * Deterministic colour from a name so every user keeps the same avatar tint.
 */
const PALETTE = [
  'linear-gradient(135deg,#4f46e5,#6366f1)',
  'linear-gradient(135deg,#06b6d4,#0ea5e9)',
  'linear-gradient(135deg,#10b981,#059669)',
  'linear-gradient(135deg,#f59e0b,#f97316)',
  'linear-gradient(135deg,#ef4444,#f43f5e)',
  'linear-gradient(135deg,#8b5cf6,#a855f7)',
  'linear-gradient(135deg,#ec4899,#db2777)',
  'linear-gradient(135deg,#14b8a6,#0d9488)',
];

const colorFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
};

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '?';

/**
 * Circular avatar with initials fallback and an optional online dot.
 */
const Avatar = ({ user, size = '', showStatus = false, isOnline = false }) => {
  const name = user?.name || 'Unknown';

  return (
    <div
      className={`avatar ${size}`}
      style={{ background: user?.avatar ? 'transparent' : colorFor(name) }}
    >
      {user?.avatar ? <img src={user.avatar} alt={name} /> : initials(name)}
      {showStatus && <span className={`status-dot ${isOnline ? 'online' : ''}`} />}
    </div>
  );
};

export default Avatar;
