import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Monitor, Moon, RotateCcw, Sun, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getRoleDashboardPath } from '../../utils/helpers';

export default function SettingsPage() {
  const {
    settings,
    toggleTheme,
    updateAppSettings,
    currentUser,
    switchRole,
    resetAllDemoData,
  } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const navigate = useNavigate();

  const handleRoleChange = (role) => {
    switchRole(role);
    navigate(getRoleDashboardPath(role));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 820 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Customize appearance, 3D rendering mode, demo role switching, and LocalStorage data reset.
          </p>
        </div>
      </div>

      {/* Appearance */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: '1.08rem' }}>Appearance & Performance</h2>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              {settings.theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
              Theme Mode ({settings.theme === 'dark' ? 'Dark Navy & Violet' : 'Clean Light'})
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Switch between premium dark navy-violet and crisp light theme.
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={toggleTheme}>
            Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Monitor size={16} /> Prefer 2D Knowledge Map (Low-Power Mode)
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Use the lightweight 2D card constellation instead of Three.js WebGL scenes.
            </p>
          </div>
          <button
            type="button"
            className={`switch ${settings.reduced3D ? 'on' : ''}`}
            onClick={() => updateAppSettings({ reduced3D: !settings.reduced3D })}
          >
            <span className="switch-knob" />
          </button>
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
              Auto-Generate Local AI Draft on Submission
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              Automatically queue a template-generated draft for Faculty review whenever a student posts a doubt.
            </p>
          </div>
          <button
            type="button"
            className={`switch ${settings.autoGenerateAIDraft !== false ? 'on' : ''}`}
            onClick={() =>
              updateAppSettings({ autoGenerateAIDraft: settings.autoGenerateAIDraft === false })
            }
          >
            <span className="switch-knob" />
          </button>
        </div>
      </div>

      {/* Role Switcher */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={17} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '1.08rem' }}>Demonstration Role Switcher</h2>
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Quickly switch between Student, Mentor, and Faculty workspaces during project presentation.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['student', 'mentor', 'faculty'].map((role) => (
            <button
              key={role}
              type="button"
              className={`btn ${currentUser?.role === role ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize' }}
              onClick={() => handleRoleChange(role)}
            >
              {role} View
            </button>
          ))}
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="card" style={{ borderColor: 'rgba(244, 63, 94, 0.35)' }}>
        <h2 style={{ fontSize: '1.08rem', marginBottom: 6 }}>LocalStorage Management</h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
          Restore all sample subjects, topics, doubts, answers, notifications, and demo user scores back to the initial demonstration state.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={15} /> Reset Demo Data
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.86rem', color: 'var(--rose)', fontWeight: 600 }}>
              Confirm overwriting current browser data?
            </span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                resetAllDemoData();
                setConfirmReset(false);
              }}
            >
              Yes, Reset Everything
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
