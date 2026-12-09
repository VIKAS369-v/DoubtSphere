import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, ArrowRight, FolderTree } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SubjectsPage() {
  const { subjects, doubts, currentUser, toggleFollow } = useApp();
  const navigate = useNavigate();

  const followed = new Set(currentUser?.followedTopics || []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Subjects & Topics</h1>
          <p className="page-subtitle">
            Follow topics to receive local notifications when new doubts arrive, or click any topic to explore discussions.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        {subjects.map((subj) => {
          const subjCount = doubts.filter((d) => d.subject === subj.name).length;
          return (
            <div key={subj.id} className="card-depth" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: subj.color || 'var(--accent-primary)',
                    }}
                  />
                  <h2 style={{ fontSize: '1.12rem' }}>{subj.name}</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/student/explore?subject=${encodeURIComponent(subj.name)}`)}
                >
                  {subjCount} doubts <ArrowRight size={13} />
                </button>
              </div>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{subj.description}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(subj.topics || []).map((t) => {
                  const topicCount = doubts.filter((d) => d.topic === t.name).length;
                  const isFollowing = followed.has(t.name);
                  return (
                    <div
                      key={t.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '9px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-surface-elevated)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div
                        style={{ cursor: 'pointer', minWidth: 0 }}
                        onClick={() => navigate(`/student/explore?topic=${encodeURIComponent(t.name)}`)}
                      >
                        <div style={{ fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <FolderTree size={13} color="var(--text-muted)" />
                          <span>{t.name}</span>
                          <span className="badge badge-neutral" style={{ padding: '1px 6px', fontSize: '0.7rem' }}>
                            {topicCount}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {(t.subtopics || []).join(' · ')}
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${isFollowing ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => toggleFollow(t.name)}
                      >
                        {isFollowing ? (
                          <>
                            <Bell size={12} /> Following
                          </>
                        ) : (
                          <>
                            <BellOff size={12} /> Follow
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
