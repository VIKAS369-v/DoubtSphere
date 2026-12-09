import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Lock, MessageSquarePlus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';

export default function MyDoubtsPage() {
  const { doubts, currentUser, editDoubt, removeDoubt } = useApp();
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const myDoubts = doubts.filter((d) => d.authorId === currentUser?.id);
  const filtered = myDoubts.filter((d) => {
    if (filter === 'resolved') return d.status === 'resolved';
    if (filter === 'open') return d.status !== 'resolved';
    return true;
  });

  const openEditModal = (doubt) => {
    setEditing(doubt);
    setEditTitle(doubt.title);
    setEditDesc(doubt.description);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editing) return;
    editDoubt(editing.id, { title: editTitle, description: editDesc });
    setEditing(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">My Doubts</h1>
          <p className="page-subtitle">
            Manage questions you have posted, including anonymous threads only you can edit or delete.
          </p>
        </div>
        <Link to="/student/ask" className="btn btn-primary">
          <MessageSquarePlus size={15} /> Ask New Doubt
        </Link>
      </div>

      <div className="tabs">
        {[
          { key: 'all', label: `All (${myDoubts.length})` },
          { key: 'open', label: `Open (${myDoubts.filter((d) => d.status !== 'resolved').length})` },
          { key: 'resolved', label: `Resolved (${myDoubts.filter((d) => d.status === 'resolved').length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tab-btn ${filter === tab.key ? 'active' : ''}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3 style={{ marginBottom: 6 }}>No doubts in this view</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            Ready to ask something new? Posting takes less than a minute.
          </p>
          <Link to="/student/ask" className="btn btn-primary">Ask Your First Doubt</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((doubt) => (
            <div key={doubt.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <DoubtCard doubt={doubt} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {doubt.isAnonymous && (
                    <span className="badge badge-neutral">
                      <Lock size={11} /> Posted Anonymously
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditModal(doubt)}>
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeDoubt(doubt.id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Edit Your Doubt</h2>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Question Title</label>
                <input
                  className="input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="textarea"
                  rows={5}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
