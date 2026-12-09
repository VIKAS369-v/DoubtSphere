import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Database, Layers, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

export default function AboutPage() {
  return (
    <div className="public-shell">
      <PublicNavbar />

      <main className="container" style={{ padding: '48px 24px 72px', maxWidth: 960 }}>
        <div style={{ marginBottom: 32 }}>
          <span className="badge badge-violet" style={{ marginBottom: 10 }}>
            <Sparkles size={12} /> College Project Architecture
          </span>
          <h1 style={{ fontSize: '2.2rem', marginBottom: 10 }}>About DoubtSphere</h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: 740 }}>
            DoubtSphere is an offline-capable, zero-backend peer doubt-solving platform built to eliminate classroom hesitation while demonstrating modern frontend engineering, local rule-based classification, 3D visualization, and role-based academic workflows.
          </p>
        </div>

        <div className="grid-2" style={{ gap: 20, marginBottom: 28 }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Database size={18} color="var(--accent-primary)" />
              <h2 style={{ fontSize: '1.1rem' }}>LocalStorage Data Layer</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              All doubts, answers, votes, bookmarks, users, subjects, topics, and notifications live inside browser <code>localStorage</code> via <code>src/utils/storage.js</code>. Session drafts use <code>sessionStorage</code>. No Supabase, Firebase, or external database is used.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Cpu size={18} color="var(--cyan)" />
              <h2 style={{ fontSize: '1.1rem' }}>Local Classifier & Answer Drafts</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <code>classifier.js</code> maps keywords to Subject/Topic/Subtopic and computes Jaccard similarity for duplicate checks. <code>answerGenerator.js</code> builds structured 4-part educational drafts purely from local templates.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Layers size={18} color="var(--amber)" />
              <h2 style={{ fontSize: '1.1rem' }}>Lightweight Three.js & Chart.js</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              The interactive 3D Knowledge Universe and 3D Assistant Orb run via Three.js with clean WebGL disposal and a responsive 2D mobile fallback. Faculty analytics render live charts via Chart.js.
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <ShieldCheck size={18} color="var(--emerald)" />
              <h2 style={{ fontSize: '1.1rem' }}>Anonymity & Faculty Verification</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Anonymous doubts strictly display &ldquo;Anonymous Student&rdquo; in public views. Local AI drafts enter a Faculty Review Queue where professors edit, approve, or reject before awarding the Faculty Verified badge.
            </p>
          </div>
        </div>

        <div className="card-depth" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '1.12rem', marginBottom: 4 }}>Ready to walk through the demo?</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Jump into Student, Mentor, or Faculty mode in one click.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login" className="btn btn-primary">
              <Lock size={14} /> Open Demo Login
            </Link>
            <Link to="/" className="btn btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
