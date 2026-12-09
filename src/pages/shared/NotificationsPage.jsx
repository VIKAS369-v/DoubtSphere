import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/helpers';

export default function NotificationsPage() {
  const { notifications, readNotification, readAllNotifications } = useApp();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            Updates for answers, faculty verifications, comments, and followed topics.
          </p>
        </div>
        {unreadCount > 0 && (
          <button type="button" className="btn btn-secondary" onClick={readAllNotifications}>
            <CheckCheck size={15} /> Mark All Read ({unreadCount})
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 44 }}>
          <Bell size={28} color="var(--text-muted)" style={{ marginBottom: 10 }} />
          <h3 style={{ marginBottom: 6 }}>You&apos;re all caught up</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            New replies, faculty approvals, and followed topic alerts will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((item) => (
            <div
              key={item.id}
              className="card"
              onClick={() => {
                readNotification(item.id);
                if (item.doubtId) navigate(`/doubt/${item.doubtId}`);
              }}
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                borderColor: item.read ? undefined : 'var(--border-accent)',
                background: item.read ? 'var(--bg-surface)' : 'var(--accent-soft)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  {!item.read && (
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)' }} />
                  )}
                  <strong style={{ fontSize: '0.95rem' }}>{item.title}</strong>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{item.message}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {formatRelativeTime(item.createdAt)}
                </span>
                {!item.read && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      readNotification(item.id);
                    }}
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
