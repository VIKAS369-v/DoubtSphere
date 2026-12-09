import React, { useState } from 'react';
import { Award, CheckCircle2, HelpCircle, Save, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/helpers';
import LeaderboardWidget from '../../components/common/LeaderboardWidget';

export default function ProfilePage() {
  const { currentUser, doubts, answers, updateProfile } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [bio, setBio] = useState(currentUser?.bio || '');

  if (!currentUser) return null;

  const myDoubtsCount = doubts.filter((d) => d.authorId === currentUser.id).length;
  const myAnswersCount = answers.filter((a) => a.authorId === currentUser.id).length;

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({ name: name.trim() || currentUser.name, department, bio });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Profile & Achievements</h1>
          <p className="page-subtitle">
            Contribution points, earned badges, and local profile information.
          </p>
        </div>
      </div>

      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card-depth" style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <div className="avatar" style={{ width: 64, height: 64, fontSize: '1.3rem' }}>
              {getInitials(currentUser.name)}
            </div>
            <div style={{ flex: '1 1 220px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: '1.35rem' }}>{currentUser.name}</h2>
                <span className="badge badge-violet" style={{ textTransform: 'capitalize' }}>
                  <Shield size={11} /> {currentUser.role}
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {currentUser.department} · {currentUser.email}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {(currentUser.badges || []).length === 0 ? (
                  <span className="badge badge-neutral">Answer a doubt to earn your first badge</span>
                ) : (
                  currentUser.badges.map((badge) => (
                    <span key={badge} className="badge badge-emerald">
                      <Award size={11} /> {badge}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid-3" style={{ gap: 14 }}>
            <div className="stat-card">
              <div className="stat-header">
                <span>Points</span>
                <Award size={16} color="var(--amber)" />
              </div>
              <div className="stat-value">{currentUser.points || 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span>Doubts Asked</span>
                <HelpCircle size={16} color="var(--accent-primary)" />
              </div>
              <div className="stat-value">{myDoubtsCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-header">
                <span>Answers Written</span>
                <CheckCircle2 size={16} color="var(--emerald)" />
              </div>
              <div className="stat-value">{myAnswersCount}</div>
            </div>
          </div>

          <form className="card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ fontSize: '1.05rem' }}>Edit Profile</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">Display Name</label>
              <input
                id="prof-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-dept">Department / Program</label>
              <input
                id="prof-dept"
                className="input"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-bio">Bio</label>
              <textarea
                id="prof-bio"
                className="textarea"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Save size={14} /> Save Profile
              </button>
            </div>
          </form>
        </div>

        <LeaderboardWidget limit={5} />
      </div>
    </div>
  );
}
