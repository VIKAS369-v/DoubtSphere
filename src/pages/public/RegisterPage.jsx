import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';
import { getRoleDashboardPath } from '../../utils/helpers';

export default function RegisterPage() {
  const { registerAccount } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('B.Tech Computer Science');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter both your display name and email.');
      return;
    }
    const created = registerAccount({ name, email, role, department });
    navigate(getRoleDashboardPath(created.role));
  };

  return (
    <div className="public-shell">
      <PublicNavbar />

      <main className="container" style={{ padding: '48px 24px 72px', maxWidth: 540 }}>
        <div className="card-depth">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <UserPlus size={20} color="var(--accent-primary)" />
            <h1 style={{ fontSize: '1.55rem' }}>Create Local Demo Account</h1>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 20 }}>
            Your profile is stored locally inside browser LocalStorage so you can test posting doubts, answering peers, and saving bookmarks.
          </p>

          {error && (
            <div className="badge badge-rose" style={{ marginBottom: 14, width: '100%', padding: '8px 12px', borderRadius: 8 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="input"
                placeholder="e.g., Priya Verma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">College Email (Demo)</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="e.g., priya@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-dept">Department / Program</label>
              <input
                id="reg-dept"
                type="text"
                className="input"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">Account Role</label>
              <select
                id="reg-role"
                className="select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="faculty">Faculty Reviewer</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
              Create Profile & Enter <ArrowRight size={15} />
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            Already using a demo role?{' '}
            <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
              Go to Demo Login
            </Link>
          </p>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
