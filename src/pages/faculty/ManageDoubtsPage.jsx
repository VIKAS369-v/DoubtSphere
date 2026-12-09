import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/helpers';

export default function ManageDoubtsPage() {
  const { doubts, answers, users, editDoubt, removeDoubt } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return doubts;
    return doubts.filter((d) =>
      `${d.title} ${d.subject} ${d.topic}`.toLowerCase().includes(q)
    );
  }, [doubts, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Manage Doubts</h1>
          <p className="page-subtitle">
            Moderate campus discussions, toggle resolution status, or remove duplicate posts.
          </p>
        </div>
      </div>

      <div style={{ position: 'relative', maxWidth: 420 }}>
        <Search
          size={15}
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
        />
        <input
          type="search"
          className="input"
          style={{ paddingLeft: 36 }}
          placeholder="Filter doubts by title, subject, or topic..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Subject / Topic</th>
              <th>Author</th>
              <th>Answers</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((doubt) => {
              const author = users.find((u) => u.id === doubt.authorId);
              const dAns = answers.filter((a) => a.doubtId === doubt.id && a.reviewStatus !== 'rejected');
              return (
                <tr key={doubt.id}>
                  <td style={{ maxWidth: 320 }}>
                    <div style={{ fontWeight: 600 }}>{doubt.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {formatRelativeTime(doubt.createdAt)} · {doubt.votes || 0} helpful
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <span className="badge badge-violet">{doubt.subject}</span>
                      <span className="badge badge-neutral">{doubt.topic}</span>
                    </div>
                  </td>
                  <td>{doubt.isAnonymous ? 'Anonymous Student' : author?.name || 'Student'}</td>
                  <td>{dAns.length}</td>
                  <td>
                    <span className={`badge ${doubt.status === 'resolved' ? 'badge-emerald' : 'badge-amber'}`}>
                      {doubt.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Link to={`/doubt/${doubt.id}`} className="btn btn-secondary btn-sm">
                        <ExternalLink size={12} /> Open
                      </Link>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() =>
                          editDoubt(doubt.id, {
                            status: doubt.status === 'resolved' ? 'open' : 'resolved',
                          })
                        }
                      >
                        <CheckCircle2 size={12} /> {doubt.status === 'resolved' ? 'Reopen' : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeDoubt(doubt.id)}
                        title="Delete doubt"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
