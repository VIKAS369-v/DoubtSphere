import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface)',
        padding: '44px 0 28px',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 28,
            marginBottom: 32,
          }}
        >
          <div>
            <div className="brand-mark" style={{ marginBottom: 10 }}>
              <span className="brand-icon">
                <Sparkles size={17} />
              </span>
              <span>DoubtSphere</span>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', maxWidth: 280 }}>
              No question is too small. Every doubt deserves an answer. Built as an offline-ready local academic demonstration platform.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.88rem', marginBottom: 10 }}>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Link to="/login">Demo Role Login</Link>
              <Link to="/register">Create Local Profile</Link>
              <Link to="/about">Architecture & Viva Guide</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.88rem', marginBottom: 10 }}>Core Workflows</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Link to="/student/ask">Anonymous Doubt Posting</Link>
              <Link to="/student/explore">Explore Peer Discussions</Link>
              <Link to="/student/universe">3D Knowledge Universe</Link>
              <Link to="/faculty/review">Faculty Verification Queue</Link>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.88rem', marginBottom: 10 }}>Local Demonstration</h4>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              100% browser-powered using React, Three.js, Chart.js, LocalStorage, and rule-based local NLP classification. No external servers or API keys.
            </p>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>DoubtSphere College Demonstration Project · Runs 100% Locally</span>
          <span>Student · Mentor · Faculty Roles Included</span>
        </div>
      </div>
    </footer>
  );
}
