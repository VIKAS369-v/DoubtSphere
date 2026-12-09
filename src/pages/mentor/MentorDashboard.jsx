import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, ClipboardList, GraduationCap, MessageSquare } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';
import LeaderboardWidget from '../../components/common/LeaderboardWidget';

export default function MentorDashboard() {
  const { currentUser, doubts, answers } = useApp();

  const expertise = currentUser?.expertise || [];

  const assignedDoubts = useMemo(
    () =>
      doubts.filter(
        (d) => d.assignedMentorId === currentUser?.id || expertise.includes(d.topic)
      ),
    [doubts, currentUser, expertise]
  );

  const unansweredDoubts = useMemo(
    () =>
      doubts.filter((d) => {
        const dAnswers = answers.filter(
          (a) => a.doubtId === d.id && a.reviewStatus === 'approved'
        );
        return dAnswers.length === 0 || d.status !== 'resolved';
      }),
    [doubts, answers]
  );

  const myMentorAnswers = useMemo(
    () => answers.filter((a) => a.authorId === currentUser?.id),
    [answers, currentUser]
  );

  const acceptedCount = myMentorAnswers.filter((a) => a.isAccepted).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Mentor Dashboard</h1>
          <p className="page-subtitle">
            Guide students with intuition-first explanations across your expertise areas.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/mentor/assigned" className="btn btn-secondary">
            <ClipboardList size={15} /> Assigned Doubts
          </Link>
          <Link to="/mentor/answer" className="btn btn-primary">
            <MessageSquare size={15} /> Answer Queue
          </Link>
        </div>
      </div>

      {/* Expertise Tags */}
      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <GraduationCap size={17} color="var(--amber)" />
            <strong style={{ fontSize: '0.94rem' }}>Subject Expertise</strong>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {expertise.map((topic) => (
              <span key={topic} className="badge badge-amber">{topic}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-header">
            <span>Assigned Doubts</span>
            <ClipboardList size={16} color="var(--accent-primary)" />
          </div>
          <div className="stat-value">{assignedDoubts.length}</div>
          <div className="stat-foot">Matched to your topics</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Open / Unanswered</span>
            <MessageSquare size={16} color="var(--amber)" />
          </div>
          <div className="stat-value">{unansweredDoubts.length}</div>
          <div className="stat-foot">Awaiting mentor insight</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Answers Written</span>
            <Award size={16} color="var(--cyan)" />
          </div>
          <div className="stat-value">{myMentorAnswers.length}</div>
          <div className="stat-foot">{currentUser?.points || 0} mentor points</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Accepted Solutions</span>
            <CheckCircle2 size={16} color="var(--emerald)" />
          </div>
          <div className="stat-value">{acceptedCount}</div>
          <div className="stat-foot">Verified helpful by learners</div>
        </div>
      </div>

      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.1rem' }}>Priority Assigned Doubts</h2>
            <Link to="/mentor/assigned" style={{ fontSize: '0.84rem', color: 'var(--accent-primary)' }}>
              View all &rarr;
            </Link>
          </div>
          {assignedDoubts.slice(0, 4).map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} />
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <LeaderboardWidget limit={4} title="Mentor & Peer Recognition" />
          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: 8 }}>Recent Accepted Answers</h3>
            {myMentorAnswers.filter((a) => a.isAccepted).length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Answer an open question to see accepted highlights here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {myMentorAnswers
                  .filter((a) => a.isAccepted)
                  .map((a) => {
                    const d = doubts.find((item) => item.id === a.doubtId);
                    return (
                      <Link
                        key={a.id}
                        to={`/doubt/${a.doubtId}`}
                        style={{
                          padding: 10,
                          borderRadius: 8,
                          background: 'var(--bg-surface-elevated)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.84rem',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>{d?.title || 'Discussion'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--emerald)', marginTop: 3 }}>
                          {a.votes} helpful votes · Accepted
                        </div>
                      </Link>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
