import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';

export default function AssignedDoubtsPage() {
  const { currentUser, doubts } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');
  const expertise = currentUser?.expertise || [];

  const assigned = useMemo(
    () =>
      doubts.filter((d) => {
        const isMatch = d.assignedMentorId === currentUser?.id || expertise.includes(d.topic);
        if (!isMatch) return false;
        if (statusFilter === 'open') return d.status !== 'resolved';
        if (statusFilter === 'resolved') return d.status === 'resolved';
        return true;
      }),
    [doubts, currentUser, expertise, statusFilter]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Assigned Doubts</h1>
          <p className="page-subtitle">
            Questions routed to you based on your expertise ({expertise.join(', ')}).
          </p>
        </div>
      </div>

      <div className="tabs">
        {[
          { key: 'all', label: 'All Assigned' },
          { key: 'open', label: 'Needs Guidance' },
          { key: 'resolved', label: 'Resolved' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab-btn ${statusFilter === t.key ? 'active' : ''}`}
            onClick={() => setStatusFilter(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {assigned.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-secondary)' }}>No assigned doubts match this filter.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {assigned.map((d) => (
            <DoubtCard key={d.id} doubt={d} />
          ))}
        </div>
      )}
    </div>
  );
}
