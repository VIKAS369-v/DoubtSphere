import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, User, ArrowRight, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { getRoleDashboardPath } from '../../utils/helpers';

export default function LoginPage() {
  const { users, switchRole, loginCredentials } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('aarav.student@doubtsphere.edu');
  const [selectedRole, setSelectedRole] = useState('student');

  const handleQuickRole = (role) => {
    switchRole(role);
    navigate(getRoleDashboardPath(role));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const user = loginCredentials(email, selectedRole);
    navigate(getRoleDashboardPath(user.role));
  };

  const demoCards = [
    {
      role: 'student',
      title: 'Student Demo',
      name: users.find((u) => u.role === 'student')?.name || 'Aarav Mehta',
      desc: 'Post doubts anonymously, explore discussions, bookmark answers, and explore the 3D Knowledge Universe.',
      icon: User,
      tone: 'badge-violet',
    },
    {
      role: 'mentor',
      title: 'Mentor Demo',
      name: users.find((u) => u.role === 'mentor')?.name || 'Rohan Kulkarni',
      desc: 'Review assigned subject doubts, write Mentor Answers, and track accepted solutions.',
      icon: GraduationCap,
      tone: 'badge-amber',
    },
    {
      role: 'faculty',
      title: 'Faculty Demo',
      name: users.find((u) => u.role === 'faculty')?.name || 'Dr. Kavita Sharma',
      desc: 'Review local AI drafts, approve Faculty Verified answers, manage topics, and view analytics.',
      icon: ShieldCheck,
      tone: 'badge-emerald',
    },
  ];

  return (
    <div className="public-shell">
      <PublicNavbar />

      <main className="container" style={{ padding: '48px 24px 64px', maxWidth: 980 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
            <Info size={12} /> Local Demonstration Authentication
          </span>
          <h1 style={{ fontSize: '2.1rem', marginBottom: 8 }}>Choose a Role or Sign In Locally</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 620, margin: '0 auto' }}>
            For college demonstration and viva walkthroughs, enter any role in one click. All data persists locally in your browser&apos;s LocalStorage—no external backend is used.
          </p>
        </div>

        <div className="grid-3" style={{ marginBottom: 32 }}>
          {demoCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.role} className="card-depth" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className={`badge ${card.tone}`}>{card.title}</span>
                  <Icon size={18} color="var(--text-secondary)" />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{card.name}</h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{card.desc}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ marginTop: 'auto' }}
                  onClick={() => handleQuickRole(card.role)}
                >
                  Enter as {card.role.charAt(0).toUpperCase() + card.role.slice(1)} <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>Demo Email Sign-In</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Enter a registered local demo email or pick a role fallback (demonstration only, not production-secure auth).
          </p>

          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Demo Email</label>
              <input
                id="login-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-role">Fallback Role</label>
              <select
                id="login-role"
                className="select"
                value={selectedRole}
                onChange={(e) => {
                  const r = e.target.value;
                  setSelectedRole(r);
                  const found = users.find((u) => u.role === r);
                  if (found) setEmail(found.email);
                }}
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="faculty">Faculty</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              Continue to Dashboard <ArrowRight size={15} />
            </button>
          </form>

          <p style={{ marginTop: 16, fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            Want to add a fresh local student or mentor account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
              Create Local Profile
            </Link>
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
