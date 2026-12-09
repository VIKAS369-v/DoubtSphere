import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CheckCircle2, Edit3, ShieldCheck, XCircle, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AI_DRAFT_DISCLAIMER } from '../../utils/answerGenerator';
import { formatRelativeTime } from '../../utils/helpers';

export default function ReviewDraftsPage() {
  const { doubts, answers, reviewDraft, generateDraftForDoubt } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [draftEdits, setDraftEdits] = useState({});
  const [tab, setTab] = useState('pending');

  const aiDrafts = answers.filter((a) => a.answerType === 'ai_draft' || a.verifiedBy);
  const pending = answers.filter(
    (a) => a.answerType === 'ai_draft' && a.reviewStatus === 'pending_review'
  );
  const reviewed = answers.filter(
    (a) => a.reviewStatus === 'approved' && a.facultyVerified
  );
  const rejected = answers.filter((a) => a.reviewStatus === 'rejected');

  const doubtsWithoutDraft = doubts.filter(
    (d) => !answers.some((a) => a.doubtId === d.id && a.authorId === 'system-local-ai')
  );

  const displayedList =
    tab === 'pending' ? pending : tab === 'approved' ? reviewed : rejected;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Review Local AI Drafts</h1>
          <p className="page-subtitle">
            Only explicit faculty approval grants the <strong>Faculty Verified</strong> label and makes drafts official to students.
          </p>
        </div>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'pending' ? 'active' : ''}`}
          onClick={() => setTab('pending')}
        >
          Pending Queue ({pending.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'approved' ? 'active' : ''}`}
          onClick={() => setTab('approved')}
        >
          Faculty Verified ({reviewed.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'rejected' ? 'active' : ''}`}
          onClick={() => setTab('rejected')}
        >
          Rejected ({rejected.length})
        </button>
      </div>

      {displayedList.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <ShieldCheck size={28} color="var(--emerald)" style={{ marginBottom: 10 }} />
          <h3 style={{ marginBottom: 6 }}>No drafts in this queue</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            {tab === 'pending'
              ? 'All pending local drafts have been reviewed.'
              : 'Approved or rejected drafts will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {displayedList.map((ans) => {
            const doubt = doubts.find((d) => d.id === ans.doubtId);
            if (!doubt) return null;
            const isEditing = editingId === ans.id;
            const currentText = draftEdits[ans.id] !== undefined ? draftEdits[ans.id] : ans.content;

            return (
              <div key={ans.id} className="card-depth" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge badge-violet">{doubt.subject}</span>
                    <span className="badge badge-neutral">{doubt.topic}</span>
                    <span className="badge badge-cyan">
                      <Bot size={11} /> {AI_DRAFT_DISCLAIMER}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Generated {formatRelativeTime(ans.createdAt)}
                  </span>
                </div>

                <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    STUDENT QUESTION ({doubt.isAnonymous ? 'Anonymous Student' : 'Student'})
                  </div>
                  <h2 style={{ fontSize: '1.05rem', marginBottom: 4 }}>{doubt.title}</h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{doubt.description}</p>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>Local Generated Answer Draft</strong>
                    {ans.reviewStatus === 'pending_review' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          if (isEditing) {
                            setEditingId(null);
                          } else {
                            setDraftEdits((prev) => ({ ...prev, [ans.id]: ans.content }));
                            setEditingId(ans.id);
                          }
                        }}
                      >
                        <Edit3 size={13} /> {isEditing ? 'Preview Mode' : 'Edit Draft'}
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <textarea
                      className="textarea"
                      rows={8}
                      value={currentText}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({ ...prev, [ans.id]: e.target.value }))
                      }
                    />
                  ) : (
                    <div
                      style={{
                        padding: 14,
                        borderRadius: 10,
                        border: '1px solid var(--border-default)',
                        background: 'var(--bg-input)',
                        whiteSpace: 'pre-line',
                        fontSize: '0.88rem',
                        lineHeight: 1.6,
                      }}
                    >
                      {currentText}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <Link to={`/doubt/${doubt.id}`} className="btn btn-ghost btn-sm">
                    View Discussion <ExternalLink size={13} />
                  </Link>

                  {ans.reviewStatus === 'pending_review' ? (
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          reviewDraft(ans.id, 'reject');
                          setEditingId(null);
                        }}
                      >
                        <XCircle size={14} /> Reject Draft
                      </button>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => {
                          reviewDraft(ans.id, 'approve', currentText);
                          setEditingId(null);
                        }}
                      >
                        <CheckCircle2 size={14} /> Approve &amp; Mark Faculty Verified
                      </button>
                    </div>
                  ) : (
                    <span className={`badge ${ans.facultyVerified ? 'badge-emerald' : 'badge-rose'}`}>
                      {ans.facultyVerified ? `Verified by ${ans.verifiedBy}` : 'Rejected'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate draft on demand for doubts without a draft yet */}
      {doubtsWithoutDraft.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>Generate Draft for Additional Doubts</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
            These doubts do not have a local AI draft in the review queue yet ({aiDrafts.length} total tracked):
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {doubtsWithoutDraft.map((d) => (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{d.title}</div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => generateDraftForDoubt(d)}
                >
                  <Bot size={13} /> Generate Draft
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
