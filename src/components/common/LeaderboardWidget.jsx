import React from 'react';
import { Award, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/helpers';

export default function LeaderboardWidget({ limit = 5, title = 'Weekly Leaderboard' }) {
  const { users } = useApp();

  const ranked = [...users]
    .filter((u) => u.id !== 'system-local-ai')
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .slice(0, limit);

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={17} color="var(--amber)" />
          <h3 style={{ fontSize: '0.98rem' }}>{title}</h3>
        </div>
        <span className="badge badge-neutral">Top Contributors</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ranked.map((user, idx) => (
          <div
            key={user.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 'var(--radius-sm)',
              background: idx === 0 ? 'var(--accent-soft)' : 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span
                style={{
                  width: 20,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: idx === 0 ? 'var(--amber)' : 'var(--text-muted)',
                }}
              >
                #{idx + 1}
              </span>
              <div className="avatar" style={{ width: 30, height: 30, fontSize: '0.72rem' }}>
                {getInitials(user.name)}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.name}
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {user.role} · {user.acceptedAnswers || 0} accepted
                </div>
              </div>
            </div>

            <span className="badge badge-violet">
              <Award size={11} /> {user.points || 0} pts
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
