import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as storage from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [doubts, setDoubts] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [settings, setSettings] = useState({ theme: 'dark', autoGenerateAIDraft: true, reduced3D: false });
  const [toasts, setToasts] = useState([]);

  const refreshAll = useCallback(() => {
    setSubjects(storage.getSubjects());
    setUsers(storage.getUsers());
    setDoubts(storage.getDoubts());
    setAnswers(storage.getAnswers());
    const active = storage.getCurrentUser();
    setCurrentUser(active);
    setNotifications(active ? storage.getNotifications(active.id) : []);
    const nextSettings = storage.getSettings();
    setSettings(nextSettings);
    document.documentElement.setAttribute('data-theme', nextSettings.theme || 'dark');
  }, []);

  useEffect(() => {
    storage.initializeStorageIfNeeded();
    refreshAll();
    setReady(true);
  }, [refreshAll]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    storage.updateSettings({ theme: nextTheme });
    refreshAll();
  }, [settings.theme, refreshAll]);

  const updateAppSettings = useCallback(
    (patch) => {
      storage.updateSettings(patch);
      refreshAll();
      showToast('Settings saved locally.', 'success');
    },
    [refreshAll, showToast]
  );

  const switchRole = useCallback(
    (role) => {
      const user = storage.loginDemoRole(role);
      refreshAll();
      showToast(`Switched to ${role} view (${user.name}).`, 'success');
      return user;
    },
    [refreshAll, showToast]
  );

  const loginWithUserId = useCallback(
    (userId) => {
      const user = storage.loginWithUserId(userId);
      refreshAll();
      if (user) showToast(`Signed in as ${user.name}.`, 'success');
      return user;
    },
    [refreshAll, showToast]
  );

  const loginCredentials = useCallback(
    (email, role) => {
      const user = storage.loginWithCredentials(email, role);
      refreshAll();
      showToast(`Welcome back, ${user.name}!`, 'success');
      return user;
    },
    [refreshAll, showToast]
  );

  const registerAccount = useCallback(
    (payload) => {
      const result = storage.registerUser(payload);
      refreshAll();
      showToast(
        result.existed
          ? `Signed into existing account (${result.user.name}).`
          : `Account created locally for ${result.user.name}!`,
        'success'
      );
      return result.user;
    },
    [refreshAll, showToast]
  );

  const logout = useCallback(() => {
    storage.logoutUser();
    refreshAll();
    showToast('Signed out of demo session.', 'info');
  }, [refreshAll, showToast]);

  const createDoubt = useCallback(
    (payload) => {
      const created = storage.createDoubt({
        ...payload,
        authorId: currentUser?.id || 'user-student-1',
      });
      refreshAll();
      showToast('Doubt published and saved to LocalStorage!', 'success');
      return created;
    },
    [currentUser, refreshAll, showToast]
  );

  const editDoubt = useCallback(
    (doubtId, patch) => {
      const updated = storage.updateDoubt(doubtId, patch);
      refreshAll();
      showToast('Doubt updated.', 'success');
      return updated;
    },
    [refreshAll, showToast]
  );

  const removeDoubt = useCallback(
    (doubtId) => {
      storage.deleteDoubt(doubtId);
      refreshAll();
      showToast('Doubt deleted.', 'info');
    },
    [refreshAll, showToast]
  );

  const toggleDoubtHelpful = useCallback(
    (doubtId) => {
      if (!currentUser) return;
      storage.toggleDoubtVote(doubtId, currentUser.id);
      refreshAll();
    },
    [currentUser, refreshAll]
  );

  const toggleBookmarkDoubt = useCallback(
    (doubtId) => {
      if (!currentUser) return;
      const updated = storage.toggleBookmark(currentUser.id, doubtId);
      const saved = (updated?.bookmarks || []).includes(doubtId);
      refreshAll();
      showToast(saved ? 'Saved to bookmarks.' : 'Removed from bookmarks.', 'info');
    },
    [currentUser, refreshAll, showToast]
  );

  const postAnswer = useCallback(
    (doubtId, content, answerType) => {
      if (!currentUser) return null;
      const ans = storage.addAnswer({
        doubtId,
        authorId: currentUser.id,
        authorRole: currentUser.role,
        content,
        answerType,
      });
      refreshAll();
      showToast('Answer posted!', 'success');
      return ans;
    },
    [currentUser, refreshAll, showToast]
  );

  const editAnswer = useCallback(
    (answerId, content) => {
      storage.updateAnswer(answerId, content);
      refreshAll();
      showToast('Answer updated.', 'success');
    },
    [refreshAll, showToast]
  );

  const removeAnswer = useCallback(
    (answerId) => {
      storage.deleteAnswer(answerId);
      refreshAll();
      showToast('Answer removed.', 'info');
    },
    [refreshAll, showToast]
  );

  const voteOnAnswer = useCallback(
    (answerId, direction) => {
      if (!currentUser) return;
      storage.voteAnswer(answerId, currentUser.id, direction);
      refreshAll();
    },
    [currentUser, refreshAll]
  );

  const markAcceptedAnswer = useCallback(
    (doubtId, answerId) => {
      storage.acceptAnswer(doubtId, answerId);
      refreshAll();
      showToast('Marked as accepted solution!', 'success');
    },
    [refreshAll, showToast]
  );

  const reviewDraft = useCallback(
    (answerId, action, editedContent) => {
      storage.reviewFacultyAnswer(answerId, {
        action,
        editedContent,
        facultyName: currentUser?.name || 'Dr. Kavita Sharma',
      });
      refreshAll();
      showToast(
        action === 'approve'
          ? 'Answer approved and labeled Faculty Verified!'
          : 'Draft rejected.',
        action === 'approve' ? 'success' : 'info'
      );
    },
    [currentUser, refreshAll, showToast]
  );

  const generateDraftForDoubt = useCallback(
    (doubt) => {
      const draft = storage.generateAndSaveAIDraftForDoubt(doubt);
      refreshAll();
      showToast('Local AI-style draft generated!', 'success');
      return draft;
    },
    [refreshAll, showToast]
  );

  const postComment = useCallback(
    (answerId, text, isAnonymous = false) => {
      if (!currentUser) return;
      storage.addCommentToAnswer(answerId, {
        authorId: currentUser.id,
        isAnonymous,
        text,
      });
      refreshAll();
      showToast('Comment added.', 'success');
    },
    [currentUser, refreshAll, showToast]
  );

  const toggleFollow = useCallback(
    (topicName) => {
      if (!currentUser) return;
      storage.toggleFollowTopic(currentUser.id, topicName);
      refreshAll();
    },
    [currentUser, refreshAll]
  );

  const addSubjectItem = useCallback(
    (payload) => {
      storage.addSubject(payload);
      refreshAll();
      showToast(`Subject "${payload.name}" added.`, 'success');
    },
    [refreshAll, showToast]
  );

  const addTopicItem = useCallback(
    (subjectId, topicName, subtopicName) => {
      storage.addTopicToSubject(subjectId, topicName, subtopicName);
      refreshAll();
      showToast(`Topic "${topicName}" added.`, 'success');
    },
    [refreshAll, showToast]
  );

  const removeTopicItem = useCallback(
    (subjectId, topicId) => {
      storage.deleteTopicFromSubject(subjectId, topicId);
      refreshAll();
      showToast('Topic deleted.', 'info');
    },
    [refreshAll, showToast]
  );

  const readNotification = useCallback(
    (id) => {
      storage.markNotificationRead(id);
      refreshAll();
    },
    [refreshAll]
  );

  const readAllNotifications = useCallback(() => {
    if (!currentUser) return;
    storage.markAllNotificationsRead(currentUser.id);
    refreshAll();
    showToast('All notifications marked as read.', 'info');
  }, [currentUser, refreshAll, showToast]);

  const updateProfile = useCallback(
    (patch) => {
      if (!currentUser) return;
      storage.updateUserProfile(currentUser.id, patch);
      refreshAll();
      showToast('Profile saved.', 'success');
    },
    [currentUser, refreshAll, showToast]
  );

  const resetAllDemoData = useCallback(() => {
    storage.resetDemoData();
    refreshAll();
    showToast('Demo data restored to initial state.', 'success');
  }, [refreshAll, showToast]);

  const recordDoubtView = useCallback((doubtId) => {
    storage.incrementDoubtViews(doubtId);
    setDoubts(storage.getDoubts());
  }, []);

  const value = {
    ready,
    subjects,
    users,
    doubts,
    answers,
    notifications,
    currentUser,
    settings,
    toasts,
    dismissToast,
    showToast,
    toggleTheme,
    updateAppSettings,
    switchRole,
    loginWithUserId,
    loginCredentials,
    registerAccount,
    logout,
    createDoubt,
    editDoubt,
    removeDoubt,
    toggleDoubtHelpful,
    toggleBookmarkDoubt,
    postAnswer,
    editAnswer,
    removeAnswer,
    voteOnAnswer,
    markAcceptedAnswer,
    reviewDraft,
    generateDraftForDoubt,
    postComment,
    toggleFollow,
    addSubjectItem,
    addTopicItem,
    removeTopicItem,
    readNotification,
    readAllNotifications,
    updateProfile,
    resetAllDemoData,
    recordDoubtView,
    refreshAll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
