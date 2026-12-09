import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  Compass,
  FolderTree,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getInitials, getRoleDashboardPath } from '../../utils/helpers';

const NAV_BY_ROLE = {
  student: [
    { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/student/ask', label: 'Ask a Doubt', icon: MessageSquarePlus },
    { to: '/student/explore', label: 'Explore Doubts', icon: Search },
    { to: '/student/subjects', label: 'Subjects', icon: FolderTree },
    { to: '/student/universe', label: 'Knowledge Universe', icon: Compass },
    { to: '/student/my-doubts', label: 'My Doubts', icon: HelpCircle },
    { to: '/student/saved', label: 'Saved Answers', icon: Bookmark },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
    { to: '/student/profile', label: 'Profile', icon: User },
    { to: '/student/settings', label: 'Settings', icon: Settings },
  ],
  mentor: [
    { to: '/mentor', label: 'Mentor Dashboard', icon: LayoutDashboard, end: true },
    { to: '/mentor/assigned', label: 'Assigned Doubts', icon: ClipboardList },
    { to: '/mentor/answer', label: 'Answer Doubts', icon: CheckCircle2 },
    { to: '/student/explore', label: 'Explore Doubts', icon: Search },
    { to: '/student/universe', label: 'Knowledge Universe', icon: Compass },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
    { to: '/mentor/profile', label: 'Profile', icon: User },
    { to: '/student/settings', label: 'Settings', icon: Settings },
  ],
  faculty: [
    { to: '/faculty', label: 'Faculty Dashboard', icon: LayoutDashboard, end: true },
    { to: '/faculty/review', label: 'Review AI Drafts', icon: ShieldCheck, badgeKey: 'pendingReview' },
    { to: '/faculty/doubts', label: 'Manage Doubts', icon: ClipboardList },
    { to: '/faculty/topics', label: 'Manage Topics', icon: FolderTree },
    { to: '/faculty/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/student/universe', label: 'Knowledge Universe', icon: Compass },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badgeKey: 'unread' },
    { to: '/faculty/settings', label: 'Settings', icon: Settings },
  ],
};

export default function DashboardShell({ children }) {
  const { currentUser, settings, toggleTheme, switchRole, notifications, answers, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  const role = currentUser?.role || 'student';
  const navItems = NAV_BY_ROLE[role] || NAV_BY_ROLE.student;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingReviewCount = answers.filter(
    (a) => a.answerType === 'ai_draft' && a.reviewStatus === 'pending_review'
  ).length;

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    navigate(`/student/explore?q=${encodeURIComponent(quickSearch.trim())}`);
    setQuickSearch('');
  };

  const handleRoleSwitch = (nextRole) => {
    switchRole(nextRole);
    navigate(getRoleDashboardPath(nextRole));
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand-mark">
            <span className="brand-icon" style={{ width: 30, height: 30 }}>
              <Sparkles size={15} />
            </span>
            <span style={{ fontSize: '1.02rem' }}>DoubtSphere</span>
          </Link>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-role-pill">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textTransform: 'capitalize' }}>
            <Users size={13} /> {role} Workspace
          </span>
          <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>Demo</span>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const badgeCount =
              item.badgeKey === 'unread'
                ? unreadCount
                : item.badgeKey === 'pendingReview'
                ? pendingReviewCount
                : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <span className="sidebar-link-main">
                  <Icon size={16} />
                  <span>{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="badge badge-violet" style={{ padding: '1px 7px', fontSize: '0.7rem' }}>
                    {badgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}

          <div className="sidebar-section-label">Demo Role Switcher</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, padding: '4px 4px 8px' }}>
            {['student', 'mentor', 'faculty'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleSwitch(r)}
                className={`btn btn-sm ${role === r ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0 6px', fontSize: '0.72rem', height: 28, textTransform: 'capitalize' }}
              >
                {r}
              </button>
            ))}
          </div>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="sidebar-link" style={{ padding: '7px 10px' }}>
            <span className="sidebar-link-main">
              <Home size={15} />
              <span>Public Landing</span>
            </span>
          </Link>
          <button
            type="button"
            className="sidebar-link"
            style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'left', padding: '7px 10px' }}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <span className="sidebar-link-main" style={{ color: 'var(--rose)' }}>
              <LogOut size={15} />
              <span>Sign Out</span>
            </span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>

            <form className="topbar-search" onSubmit={handleQuickSearch}>
              <Search size={14} className="topbar-search-icon" />
              <input
                type="search"
                placeholder="Search doubts, topics, keywords..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
            </form>
          </div>

          <div className="topbar-right">
            {role === 'student' && (
              <Link to="/student/ask" className="btn btn-primary btn-sm">
                <MessageSquarePlus size={14} /> Ask a Doubt
              </Link>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-label="Toggle theme"
            >
              {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/student/notifications')}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={16} />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>

            <Link
              to={role === 'mentor' ? '/mentor/profile' : '/student/profile'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 10px 4px 4px',
                borderRadius: 999,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface)',
              }}
            >
              <div className="avatar" style={{ width: 28, height: 28, fontSize: '0.72rem' }}>
                {getInitials(currentUser?.name || 'User')}
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                {currentUser?.name?.split(' ')[0] || 'Demo'}
              </span>
            </Link>
          </div>
        </header>

        <main className="app-content page-transition">{children}</main>
      </div>
    </div>
  );
}
