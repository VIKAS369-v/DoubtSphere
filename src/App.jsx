import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/common/Toast';
import DashboardShell from './components/layout/DashboardShell';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import AboutPage from './pages/public/AboutPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import AskDoubtPage from './pages/student/AskDoubtPage';
import SubjectsPage from './pages/student/SubjectsPage';
import MyDoubtsPage from './pages/student/MyDoubtsPage';
import SavedAnswersPage from './pages/student/SavedAnswersPage';

// Mentor Pages
import MentorDashboard from './pages/mentor/MentorDashboard';
import AssignedDoubtsPage from './pages/mentor/AssignedDoubtsPage';
import AnswerDoubtsPage from './pages/mentor/AnswerDoubtsPage';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import ReviewDraftsPage from './pages/faculty/ReviewDraftsPage';
import ManageDoubtsPage from './pages/faculty/ManageDoubtsPage';
import ManageTopicsPage from './pages/faculty/ManageTopicsPage';
import AnalyticsPage from './pages/faculty/AnalyticsPage';

// Shared Workspace Pages
import ExploreDoubtsPage from './pages/shared/ExploreDoubtsPage';
import DoubtDetailPage from './pages/shared/DoubtDetailPage';
import KnowledgeUniversePage from './pages/shared/KnowledgeUniversePage';
import NotificationsPage from './pages/shared/NotificationsPage';
import ProfilePage from './pages/shared/ProfilePage';
import SettingsPage from './pages/shared/SettingsPage';

function WorkspaceRoute({ children }) {
  const { ready, currentUser } = useApp();
  if (!ready) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <DashboardShell>{children}</DashboardShell>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/about" element={<AboutPage />} />

      {/* Student Routes */}
      <Route path="/student" element={<WorkspaceRoute><StudentDashboard /></WorkspaceRoute>} />
      <Route path="/student/ask" element={<WorkspaceRoute><AskDoubtPage /></WorkspaceRoute>} />
      <Route path="/student/explore" element={<WorkspaceRoute><ExploreDoubtsPage /></WorkspaceRoute>} />
      <Route path="/student/subjects" element={<WorkspaceRoute><SubjectsPage /></WorkspaceRoute>} />
      <Route path="/student/universe" element={<WorkspaceRoute><KnowledgeUniversePage /></WorkspaceRoute>} />
      <Route path="/student/my-doubts" element={<WorkspaceRoute><MyDoubtsPage /></WorkspaceRoute>} />
      <Route path="/student/saved" element={<WorkspaceRoute><SavedAnswersPage /></WorkspaceRoute>} />
      <Route path="/student/notifications" element={<WorkspaceRoute><NotificationsPage /></WorkspaceRoute>} />
      <Route path="/student/profile" element={<WorkspaceRoute><ProfilePage /></WorkspaceRoute>} />
      <Route path="/student/settings" element={<WorkspaceRoute><SettingsPage /></WorkspaceRoute>} />

      {/* Shared Doubt Discussion Detail */}
      <Route path="/doubt/:id" element={<WorkspaceRoute><DoubtDetailPage /></WorkspaceRoute>} />

      {/* Mentor Routes */}
      <Route path="/mentor" element={<WorkspaceRoute><MentorDashboard /></WorkspaceRoute>} />
      <Route path="/mentor/assigned" element={<WorkspaceRoute><AssignedDoubtsPage /></WorkspaceRoute>} />
      <Route path="/mentor/answer" element={<WorkspaceRoute><AnswerDoubtsPage /></WorkspaceRoute>} />
      <Route path="/mentor/profile" element={<WorkspaceRoute><ProfilePage /></WorkspaceRoute>} />

      {/* Faculty Routes */}
      <Route path="/faculty" element={<WorkspaceRoute><FacultyDashboard /></WorkspaceRoute>} />
      <Route path="/faculty/review" element={<WorkspaceRoute><ReviewDraftsPage /></WorkspaceRoute>} />
      <Route path="/faculty/doubts" element={<WorkspaceRoute><ManageDoubtsPage /></WorkspaceRoute>} />
      <Route path="/faculty/topics" element={<WorkspaceRoute><ManageTopicsPage /></WorkspaceRoute>} />
      <Route path="/faculty/analytics" element={<WorkspaceRoute><AnalyticsPage /></WorkspaceRoute>} />
      <Route path="/faculty/settings" element={<WorkspaceRoute><SettingsPage /></WorkspaceRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
