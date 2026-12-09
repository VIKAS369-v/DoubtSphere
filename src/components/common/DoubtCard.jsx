import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
  UserX,
  Bookmark,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime, getInitials, truncateText } from '../../utils/helpers';

export default function DoubtCard({ doubt, compact = false }) {
  const navigate = useNavigate();
  const { users, answers, currentUser, toggleBookmarkDoubt } = useApp();

  const doubtAnswers = answers.filter(
    (a) => a.doubtId === doubt.id && a.reviewStatus !== 'rejected'
  );
  const hasFacultyVerified = doubtAnswers.some((a) => a.facultyVerified);
  const author = users.find((u) => u.id === doubt.authorId);
  const isSaved = (currentUser?.bookmarks || []).includes(doubt.id);

  // Strict privacy protection: anonymous doubts never display real profile identity publicly
  const displayAuthor = doubt.isAnonymous
    ? 'Anonymous Student'
    : author?.name || 'Student';

  return (
    <article
      className="doubt-card"
      onClick={() => navigate(`/doubt/${doubt.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/doubt/${doubt.id}`);
        }
      }}
    >
      <div className="doubt-meta-row">
        <div className="doubt-tags">
          <span className="badge badge-violet">{doubt.subject}</span>
          <span className="badge badge-neutral">{doubt.topic}</span>
          {doubt.subtopic && !compact && (
            <span className="badge badge-neutral">{doubt.subtopic}</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {hasFacultyVerified && (
            <span className="badge badge-emerald">
              <ShieldCheck size={12} /> Faculty Verified
            </span>
          )}
          {doubt.status === 'resolved' ? (
            <span className="badge badge-cyan">
              <CheckCircle2 size={12} /> Resolved
            </span>
          ) : (
            <span className="badge badge-amber">
              <Clock size={12} /> Open
            </span>
          )}
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: compact ? '0.98rem' : '1.08rem', fontWeight: 650, lineHeight: 1.35 }}>
          {doubt.title}
        </h3>
        {!compact && (
          <p style={{ marginTop: 6, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {truncateText(doubt.description, 170)}
          </p>
        )}
      </div>

      <div className="doubt-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className={`avatar ${doubt.isAnonymous ? 'avatar-anon' : ''}`} style={{ width: 26, height: 26, fontSize: '0.7rem' }}>
            {doubt.isAnonymous ? <UserX size={13} /> : getInitials(displayAuthor)}
          </div>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {!doubt.isAnonymous && <UserCheck size={12} color="var(--accent-primary)" />}
            {displayAuthor}
          </span>
          <span>· {formatRelativeTime(doubt.createdAt)}</span>
        </div>

        <div className="doubt-stats">
          <span className="doubt-stat-item" title="Helpful votes">
            <ThumbsUp size={13} /> {doubt.votes || 0}
          </span>
          <span className="doubt-stat-item" title="Answers">
            <MessageSquare size={13} /> {doubtAnswers.length}
          </span>
          {currentUser && (
            <button
              type="button"
              className="btn-ghost"
              style={{
                border: 'none',
                padding: '3px 6px',
                borderRadius: 6,
                cursor: 'pointer',
                color: isSaved ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
              onClick={(e) => {
                e.stopPropagation();
                toggleBookmarkDoubt(doubt.id);
              }}
              title={isSaved ? 'Remove bookmark' : 'Bookmark doubt'}
            >
              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
