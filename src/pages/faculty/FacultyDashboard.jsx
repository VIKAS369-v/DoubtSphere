import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import LeaderboardWidget from '../../components/common/LeaderboardWidget';

export default function FacultyDashboard() {
  const { doubts, answers, users } = useApp();

  const stats = useMemo(() => {
    const resolved = doubts.filter((d) => d.status === 'resolved').length;
    const unresolved = doubts.length - resolved;
    const pendingDrafts = answers.filter(
      (a) => a.answerType === 'ai_draft' && a.reviewStatus === 'pending_review'
    ).length;
    const verifiedAnswers = answers.filter((a) => a.facultyVerified).length;
    const studentContributions = answers.filter((a) => a.authorRole === 'student').length;
    return {
      total: doubts.length,
      resolved,
      unresolved,
      pendingDrafts,
      verifiedAnswers,
      studentContributions,
    };
  }, [doubts, answers]);

  const topicBreakdown = useMemo(() => {
    const map = {};
    doubts.forEach((d) => {
      if (!map[d.topic]) map[d.topic] = { topic: d.topic, subject: d.subject, total: 0, resolved: 0 };
      map[d.topic].total += 1;
      if (d.status === 'resolved') map[d.topic].resolved += 1;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [doubts]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Faculty Overview</h1>
          <p className="page-subtitle">
            Monitor campus doubt volume, verify local AI drafts, and inspect topic-level clarity gaps.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/faculty/analytics" className="btn btn-secondary">
            <BarChart3 size={15} /> View Analytics
          </Link>
          <Link to="/faculty/review" className="btn btn-primary">
            <ShieldCheck size={15} /> Review AI Drafts ({stats.pendingDrafts})
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-4">
        <div className="stat-card">
          <div className="stat-header">
            <span>Total Doubts</span>
            <HelpCircle size={16} color="var(--accent-primary)" />
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-foot">Across all subjects</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Resolved vs Open</span>
            <CheckCircle2 size={16} color="var(--emerald)" />
          </div>
          <div className="stat-value">
            {stats.resolved} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {stats.unresolved} open</span>
          </div>
          <div className="stat-foot">{stats.verifiedAnswers} faculty verified answers</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Pending AI Drafts</span>
            <Bot size={16} color="var(--amber)" />
          </div>
          <div className="stat-value">{stats.pendingDrafts}</div>
          <div className="stat-foot">Awaiting faculty approval</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span>Student Contributions</span>
            <Users size={16} color="var(--cyan)" />
          </div>
          <div className="stat-value">{stats.studentContributions}</div>
          <div className="stat-foot">{users.filter((u) => u.role === 'student').length} active student profiles</div>
        </div>
      </div>

      <div className="dashboard-split">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.05rem' }}>Topic-Wise Analytics Summary</h2>
            <Link to="/faculty/topics" style={{ fontSize: '0.84rem', color: 'var(--accent-primary)' }}>
              Manage Topics &rarr;
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Subject</th>
                  <th>Total</th>
                  <th>Resolved</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {topicBreakdown.map((row) => (
                  <tr key={row.topic}>
                    <td style={{ fontWeight: 600 }}>{row.topic}</td>
                    <td>{row.subject}</td>
                    <td>{row.total}</td>
                    <td>{row.resolved}</td>
                    <td>
                      {row.resolved === row.total ? (
                        <span className="badge badge-emerald">All Resolved</span>
                      ) : (
                        <span className="badge badge-amber">
                          <Clock size={11} /> {row.total - row.resolved} Open
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <LeaderboardWidget limit={5} title="Top Student & Mentor Contributors" />
      </div>
    </div>
  );
}
