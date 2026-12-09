import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/helpers';

export default function AnswerDoubtsPage() {
  const { doubts, answers, postAnswer } = useApp();
  const [drafts, setDrafts] = useState({});

  const openDoubts = doubts.filter((d) => d.status !== 'resolved');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Answer Doubts</h1>
          <p className="page-subtitle">
            Respond directly to unresolved student questions as a Mentor. All answers are saved to LocalStorage.
          </p>
        </div>
      </div>

      {openDoubts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>All campus doubts are currently resolved!</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {openDoubts.map((doubt) => {
            const ansCount = answers.filter(
              (a) => a.doubtId === doubt.id && a.reviewStatus === 'approved'
            ).length;
            return (
              <div key={doubt.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="badge badge-violet">{doubt.subject}</span>
                    <span className="badge badge-neutral">{doubt.topic}</span>
                    <span className="badge badge-amber">{ansCount} approved answers</span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {doubt.isAnonymous ? 'Anonymous Student' : 'Student'} · {formatRelativeTime(doubt.createdAt)}
                  </span>
                </div>

                <div>
                  <h2 style={{ fontSize: '1.08rem', marginBottom: 4 }}>{doubt.title}</h2>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{doubt.description}</p>
                </div>

                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="Write a clear Mentor Answer for this student..."
                  value={drafts[doubt.id] || ''}
                  onChange={(e) =>
                    setDrafts((prev) => ({ ...prev, [doubt.id]: e.target.value }))
                  }
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <Link to={`/doubt/${doubt.id}`} className="btn btn-ghost btn-sm">
                    Open Full Thread <ExternalLink size={13} />
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const text = drafts[doubt.id] || '';
                      if (!text.trim()) return;
                      postAnswer(doubt.id, text, 'mentor');
                      setDrafts((prev) => ({ ...prev, [doubt.id]: '' }));
                    }}
                  >
                    <Send size={13} /> Submit Mentor Answer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
