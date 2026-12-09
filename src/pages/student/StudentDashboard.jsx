import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Flame,
  HelpCircle,
  MessageSquarePlus,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';
import LeaderboardWidget from '../../components/common/LeaderboardWidget';
import { formatRelativeTime } from '../../utils/helpers';

export default function StudentDashboard() {
  const { currentUser, doubts, answers, notifications } = useApp();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const myDoubts = doubts.filter((d) => d.authorId === currentUser?.id);
    const resolved = doubts.filter((d) => d.status === 'resolved').length;
    const myAnswers = answers.filter((a) => a.authorId === currentUser?.id).length;
    const pending = doubts.filter((d) => d.status !== 'resolved').length;
    return {
      totalPosted: myDoubts.length,
      resolved,
      answersContributed: myAnswers,
      pending,
    };
  }, [doubts, answers, currentUser]);

  const activeTopics = useMemo(() => {
    const map = {};
    doubts.forEach((d) => {
      if (!map[d.topic]) map[d.topic] = { topic: d.topic, subject: d.subject, count: 0 };
      map[d.topic].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [doubts]);

  const trendingDoubts = useMemo(
    () => [...doubts].sort((a, b) => (b.votes + b.views * 0.1) - (a.votes + a.views * 0.1)).slice(0, 3),
    [doubts]
  );

  const recommendedDoubts = useMemo(() => {
    const followed = new Set(currentUser?.followedTopics || []);
    const matched = doubts.filter((d) => followed.has(d.topic));
    return (matched.length ? matched : doubts).slice(0, 3);
  }, [doubts, currentUser]);

  const recentActivity = useMemo(() => notifications.slice(0, 4), [notifications]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Welcome back, {currentUser?.name || 'Student'}</h1>
          <p className="page-subtitle">
            No question is too small. Ask freely, follow topics, or help a peer clarify a concept.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/student/universe" className="btn btn-secondary">
            <Compass size={15} /> 3D Universe
          </Link>
          <Link to="/student/ask" className="btn btn-primary">
            <MessageSquarePlus size={15} /> Ask a Doubt
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-header">
            <span>My Doubts Posted</span>
            <span className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
              <HelpCircle size={16} />
            </span>
          </div>
          <div className="stat-value">{stats.totalPosted}</div>
          <div className="stat-foot">Across {doubts.length} campus doubts</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Doubts Resolved</span>
            <span className="stat-icon" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
              <CheckCircle2 size={16} />
            </span>
          </div>
          <div className="stat-value">{stats.resolved}</div>
          <div className="stat-foot">Peer, mentor & faculty solved</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Answers Contributed</span>
            <span className="stat-icon" style={{ background: 'var(--cyan-soft)', color: 'var(--cyan)' }}>
              <Award size={16} />
            </span>
          </div>
          <div className="stat-value">{stats.answersContributed}</div>
          <div className="stat-foot">{currentUser?.points || 0} total points earned</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Pending Doubts</span>
            <span className="stat-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
              <Clock size={16} />
            </span>
          </div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-foot">Open for peer & mentor help</div>
        </div>
      </div>

      {/* Recently Active Topics */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: '1.02rem' }}>Recently Active Topics</h2>
          <Link to="/student/subjects" style={{ fontSize: '0.84rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
            Browse all subjects &rarr;
          </Link>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {activeTopics.map((item) => (
            <button
              key={item.topic}
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate(`/student/explore?topic=${encodeURIComponent(item.topic)}`)}
            >
              <span>{item.topic}</span>
              <span className="badge badge-violet" style={{ padding: '1px 6px', fontSize: '0.7rem' }}>
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split */}
      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Flame size={17} color="var(--amber)" />
                <h2 style={{ fontSize: '1.08rem' }}>Trending Doubts</h2>
              </div>
              <Link to="/student/explore" style={{ fontSize: '0.84rem', color: 'var(--accent-primary)' }}>
                Explore feed
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {trendingDoubts.map((doubt) => (
                <DoubtCard key={doubt.id} doubt={doubt} />
              ))}
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Sparkles size={17} color="var(--accent-primary)" />
              <h2 style={{ fontSize: '1.08rem' }}>Recommended Discussions</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recommendedDoubts.map((doubt) => (
                <DoubtCard key={doubt.id} doubt={doubt} compact />
              ))}
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <LeaderboardWidget limit={4} />

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={16} color="var(--cyan)" />
                <h3 style={{ fontSize: '0.98rem' }}>Recent Activity</h3>
              </div>
              <Link to="/student/notifications" style={{ fontSize: '0.8rem', color: 'var(--accent-primary)' }}>
                View all
              </Link>
            </div>

            {recentActivity.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No notifications yet. Post or answer a doubt to start activity!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => item.doubtId && navigate(`/doubt/${item.doubtId}`)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      cursor: item.doubtId ? 'pointer' : 'default',
                    }}
                  >
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{item.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {item.message}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      {formatRelativeTime(item.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
