import React, { useState } from 'react';
import { FolderPlus, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ManageTopicsPage() {
  const { subjects, doubts, addSubjectItem, addTopicItem, removeTopicItem } = useApp();

  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectDesc, setNewSubjectDesc] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#7c5cff');

  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '');
  const [newTopicName, setNewTopicName] = useState('');
  const [newSubtopicName, setNewSubtopicName] = useState('');

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    addSubjectItem({
      name: newSubjectName,
      description: newSubjectDesc,
      color: newSubjectColor,
    });
    setNewSubjectName('');
    setNewSubjectDesc('');
  };

  const handleAddTopic = (e) => {
    e.preventDefault();
    const targetId = selectedSubjectId || subjects[0]?.id;
    if (!targetId || !newTopicName.trim()) return;
    addTopicItem(targetId, newTopicName, newSubtopicName);
    setNewTopicName('');
    setNewSubtopicName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Manage Subjects &amp; Topics</h1>
          <p className="page-subtitle">
            Organize academic categories displayed across Ask Doubt, Smart Grouping, and the 3D Knowledge Universe.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        <form className="card" onSubmit={handleAddTopic} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FolderPlus size={17} color="var(--accent-primary)" /> Add Topic to Subject
          </h2>
          <div className="form-group">
            <label className="form-label">Select Subject</label>
            <select
              className="select"
              value={selectedSubjectId || subjects[0]?.id || ''}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Topic Name</label>
            <input
              className="input"
              placeholder="e.g., Computer Networks"
              value={newTopicName}
              onChange={(e) => setNewTopicName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Initial Subtopic (Optional)</label>
            <input
              className="input"
              placeholder="e.g., TCP/IP & Routing"
              value={newSubtopicName}
              onChange={(e) => setNewSubtopicName(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={14} /> Add Topic
          </button>
        </form>

        <form className="card" onSubmit={handleAddSubject} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={17} color="var(--cyan)" /> Create New Subject
          </h2>
          <div className="form-group">
            <label className="form-label">Subject Name</label>
            <input
              className="input"
              placeholder="e.g., Artificial Intelligence"
              value={newSubjectName}
              onChange={(e) => setNewSubjectName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              className="input"
              placeholder="Short summary for students"
              value={newSubjectDesc}
              onChange={(e) => setNewSubjectDesc(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Node Accent Color (3D Universe)</label>
            <input
              type="color"
              value={newSubjectColor}
              onChange={(e) => setNewSubjectColor(e.target.value)}
              style={{ width: 64, height: 34, border: 'none', background: 'transparent', cursor: 'pointer' }}
            />
          </div>
          <button type="submit" className="btn btn-secondary">
            <Plus size={14} /> Add Subject
          </button>
        </form>
      </div>

      <div className="grid-2" style={{ gap: 16 }}>
        {subjects.map((subj) => (
          <div key={subj.id} className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: subj.color }} />
                <strong style={{ fontSize: '1rem' }}>{subj.name}</strong>
              </div>
              <span className="badge badge-neutral">
                {doubts.filter((d) => d.subject === subj.name).length} doubts
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(subj.topics || []).map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{t.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 8 }}>
                      ({doubts.filter((d) => d.topic === t.name).length} doubts)
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeTopicItem(subj.id, t.id)}
                    title="Delete topic"
                  >
                    <Trash2 size={13} color="var(--rose)" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
