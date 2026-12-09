import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  GitBranch,
  GraduationCap,
  Lock,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import KnowledgeUniverse3D from '../../components/three/KnowledgeUniverse3D';
import LeaderboardWidget from '../../components/common/LeaderboardWidget';

export default function LandingPage() {
  const { subjects, doubts, answers, users, currentUser, switchRole, settings } = useApp();
  const navigate = useNavigate();

  const resolvedCount = doubts.filter((d) => d.status === 'resolved').length;
  const verifiedCount = answers.filter((a) => a.facultyVerified).length;

  const ensureStudentAndGo = (path) => {
    if (!currentUser) {
      switchRole('student');
    }
    navigate(path);
  };

  return (
    <div className="public-shell">
      <PublicNavbar />

      <main>
        {/* Hero Section */}
        <section className="container">
          <div className="hero-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: 'fit-content' }}>
                <span className="badge badge-violet">
                  <Sparkles size={12} /> No question is too small. Every doubt deserves an answer.
                </span>
              </div>

              <h1 style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.45rem)', fontWeight: 800, lineHeight: 1.08 }}>
                Questions are better when shared.
              </h1>

              <p style={{ fontSize: '1.08rem', color: 'var(--text-secondary)', maxWidth: 540, lineHeight: 1.65 }}>
                A safe learning space where you can ask anonymously, discover answers and learn together.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => ensureStudentAndGo('/student/explore')}
                >
                  Start Exploring <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => ensureStudentAndGo('/student/ask')}
                >
                  <MessageSquarePlus size={16} /> Ask Your First Doubt
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  flexWrap: 'wrap',
                  paddingTop: 14,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <div>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{doubts.length}</strong>{' '}
                  active doubts
                </div>
                <div>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--emerald)' }}>{resolvedCount}</strong>{' '}
                  resolved threads
                </div>
                <div>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--accent-primary)' }}>{verifiedCount}</strong>{' '}
                  faculty verified
                </div>
              </div>
            </div>

            <div>
              <KnowledgeUniverse3D
                subjects={subjects}
                doubts={doubts}
                height={430}
                compact
                reduced3D={settings.reduced3D}
                onSelectTopic={(topic) =>
                  ensureStudentAndGo(`/student/explore?topic=${encodeURIComponent(topic.name)}`)
                }
              />
            </div>
          </div>
        </section>

        {/* 1. The Problem We Solve */}
        <section style={{ padding: '56px 0', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
          <div className="container">
            <div style={{ maxWidth: 680, marginBottom: 32 }}>
              <span className="badge badge-amber" style={{ marginBottom: 10 }}>The Problem We Solve</span>
              <h2 style={{ fontSize: '1.9rem', marginBottom: 10 }}>
                Classroom hesitation silences curiosity before learning even starts.
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
                Students often hold back questions during lectures out of fear of embarrassment or feeling behind. When doubts go unasked, foundational gaps compound.
              </p>
            </div>

            <div className="grid-3">
              <div className="card">
                <Lock size={20} color="var(--accent-primary)" style={{ marginBottom: 12 }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Zero Judgment Asking</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Ask openly or toggle Anonymous Student mode so your real profile name is never exposed publicly.
                </p>
              </div>
              <div className="card">
                <GitBranch size={20} color="var(--cyan)" style={{ marginBottom: 12 }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>No Repeated Lost Threads</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Rule-based smart topic grouping clusters similar doubts automatically under subjects and subtopics.
                </p>
              </div>
              <div className="card">
                <ShieldCheck size={20} color="var(--emerald)" style={{ marginBottom: 12 }} />
                <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>Verified Accuracy</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Peers and mentors respond quickly while faculty review drafts and stamp official Faculty Verified answers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. How DoubtSphere Works */}
        <section id="how-it-works" style={{ padding: '64px 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 38px' }}>
              <span className="badge badge-violet" style={{ marginBottom: 10 }}>How DoubtSphere Works</span>
              <h2 style={{ fontSize: '1.9rem', marginBottom: 8 }}>From confusion to verified clarity in four steps</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                Everything operates locally in your browser—instant feedback, transparent labels, and structured explanations.
              </p>
            </div>

            <div className="grid-4">
              {[
                {
                  step: '01',
                  title: 'Post Anonymously',
                  desc: 'Describe your doubt with optional screenshots and choose anonymous or public attribution.',
                },
                {
                  step: '02',
                  title: 'Auto-Classify & Match',
                  desc: 'Local logic detects Subject, Topic, Subtopic, and surfaces similar answered doubts immediately.',
                },
                {
                  step: '03',
                  title: 'Peer, Mentor & Draft Help',
                  desc: 'Peers collaborate, mentors clarify intuition, and a structured local AI-style draft is queued.',
                },
                {
                  step: '04',
                  title: 'Faculty Verification',
                  desc: 'Faculty review, refine, and approve explanations with an official Faculty Verified badge.',
                },
              ].map((item) => (
                <div key={item.step} className="card-depth">
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 700, marginBottom: 10 }}>
                    STEP {item.step}
                  </div>
                  <h3 style={{ fontSize: '1.04rem', marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3, 4, 5, 6, 7 Core Pillars Grid */}
        <section style={{ padding: '56px 0', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
          <div className="container">
            <div className="grid-2" style={{ gap: 20 }}>
              {/* 3. Anonymous Question Posting */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                    <Lock size={17} />
                  </span>
                  <h3 style={{ fontSize: '1.12rem' }}>3. Anonymous Question Posting</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Toggle anonymity on any question. Public feeds and discussion threads display{' '}
                  <strong>Anonymous Student</strong> instead of your identity, while still letting you edit or delete your own post privately.
                </p>
                <span className="badge badge-neutral">Identity Hidden Publicly</span>
              </div>

              {/* 4. Smart Topic Grouping */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span className="stat-icon" style={{ background: 'var(--cyan-soft)', color: 'var(--cyan)' }}>
                    <Zap size={17} />
                  </span>
                  <h3 style={{ fontSize: '1.12rem' }}>4. Smart Topic Grouping</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Ask &ldquo;How does binary search work?&rdquo; and DoubtSphere automatically groups it under{' '}
                  <strong>Computer Science &rarr; Data Structures &rarr; Searching Algorithms</strong> and checks for duplicates locally.
                </p>
                <span className="badge badge-cyan">100% Offline Rule Engine</span>
              </div>

              {/* 5. Peer Learning */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-primary)' }}>
                    <Users size={17} />
                  </span>
                  <h3 style={{ fontSize: '1.12rem' }}>5. Collaborative Peer Learning</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Classmates explain concepts in student-friendly language, comment on edge cases, upvote helpful insights, and earn contribution points.
                </p>
                <span className="badge badge-violet">Upvotes · Comments · Bookmarks</span>
              </div>

              {/* 6. Mentor Support */}
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span className="stat-icon" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
                    <GraduationCap size={17} />
                  </span>
                  <h3 style={{ fontSize: '1.12rem' }}>6. Dedicated Mentor Support</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
                  Senior peer mentors receive subject-matched assignments in their Mentor Dashboard so tough questions never stall unanswered.
                </p>
                <span className="badge badge-amber">Subject Expertise Routing</span>
              </div>
            </div>

            {/* 7. Faculty Verification */}
            <div className="card-depth" style={{ marginTop: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
              <div style={{ maxWidth: 680 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <ShieldCheck size={20} color="var(--emerald)" />
                  <h3 style={{ fontSize: '1.15rem' }}>7. Faculty Review & Verification</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  Every local AI-style draft passes through the Faculty Review Queue. Professors can edit, approve, or reject drafts—only explicit faculty approval grants the trusted <strong>Faculty Verified</strong> label.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => {
                  switchRole('faculty');
                  navigate('/faculty/review');
                }}
              >
                Preview Faculty Queue <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* 8. Knowledge Universe Preview */}
        <section id="universe-preview" style={{ padding: '64px 0' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
              <div>
                <span className="badge badge-violet" style={{ marginBottom: 8 }}>
                  <Compass size={12} /> 3D Knowledge Universe
                </span>
                <h2 style={{ fontSize: '1.9rem' }}>Explore how academic topics connect</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
                  Click any subject cluster in the 3D universe to zoom in and inspect live doubt counts per topic.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => ensureStudentAndGo('/student/universe')}
              >
                Open Fullscreen Universe <ArrowRight size={15} />
              </button>
            </div>

            <KnowledgeUniverse3D
              subjects={subjects}
              doubts={doubts}
              height={460}
              reduced3D={settings.reduced3D}
              onSelectTopic={(topic) =>
                ensureStudentAndGo(`/student/explore?topic=${encodeURIComponent(topic.name)}`)
              }
            />
          </div>
        </section>

        {/* 9. Community Achievements */}
        <section style={{ padding: '56px 0', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
          <div className="container">
            <div className="dashboard-split" style={{ alignItems: 'center' }}>
              <div>
                <span className="badge badge-emerald" style={{ marginBottom: 10 }}>
                  <Award size={12} /> Community Achievements
                </span>
                <h2 style={{ fontSize: '1.9rem', marginBottom: 12 }}>
                  Rewarding generosity, clarity, and verified mentorship
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', marginBottom: 22 }}>
                  Students and mentors earn points for helpful answers and accepted solutions, unlocking achievement badges tracked locally in your browser.
                </p>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="stat-card">
                    <div className="stat-header">Active Contributors</div>
                    <div className="stat-value">{users.length}</div>
                    <div className="stat-foot">Students, mentors & faculty</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-header">Answers Shared</div>
                    <div className="stat-value">{answers.length}</div>
                    <div className="stat-foot">Peer, mentor & verified drafts</div>
                  </div>
                </div>

                <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to="/login" className="btn btn-primary">
                    Try Demo Accounts <CheckCircle2 size={15} />
                  </Link>
                  <Link to="/about" className="btn btn-secondary">
                    Project Viva Guide
                  </Link>
                </div>
              </div>

              <LeaderboardWidget limit={4} title="Top Campus Contributors" />
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <PublicFooter />
    </div>
  );
}
