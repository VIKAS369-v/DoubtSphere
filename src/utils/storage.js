/**
 * Centralized LocalStorage & SessionStorage Data Management Layer
 * Handles all CRUD operations cleanly with safe fallback handling.
 */

import {
  INITIAL_ANSWERS,
  INITIAL_DOUBTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUBJECTS,
  INITIAL_USERS,
} from './seedData.js';
import { generateLocalAIDraft } from './answerGenerator.js';
import { classifyQuestion } from './classifier.js';
import { getBadgeCatalog } from './helpers.js';

const KEYS = {
  INITIALIZED: 'doubtsphere_v1_initialized',
  SUBJECTS: 'doubtsphere_v1_subjects',
  USERS: 'doubtsphere_v1_users',
  DOUBTS: 'doubtsphere_v1_doubts',
  ANSWERS: 'doubtsphere_v1_answers',
  NOTIFICATIONS: 'doubtsphere_v1_notifications',
  CURRENT_USER_ID: 'doubtsphere_v1_current_user_id',
  SETTINGS: 'doubtsphere_v1_settings',
};

const SESSION_DRAFT_KEY = 'doubtsphere_session_ask_draft';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  autoGenerateAIDraft: true,
  reduced3D: false,
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('LocalStorage write failed:', err);
    return false;
  }
}

export function initializeStorageIfNeeded() {
  const alreadyInitialized = localStorage.getItem(KEYS.INITIALIZED);
  if (alreadyInitialized === 'true') {
    // Ensure critical keys exist even if partially cleared
    if (!localStorage.getItem(KEYS.SUBJECTS)) safeWrite(KEYS.SUBJECTS, INITIAL_SUBJECTS);
    if (!localStorage.getItem(KEYS.USERS)) safeWrite(KEYS.USERS, INITIAL_USERS);
    if (!localStorage.getItem(KEYS.DOUBTS)) safeWrite(KEYS.DOUBTS, INITIAL_DOUBTS);
    if (!localStorage.getItem(KEYS.ANSWERS)) safeWrite(KEYS.ANSWERS, INITIAL_ANSWERS);
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) safeWrite(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    if (!localStorage.getItem(KEYS.SETTINGS)) safeWrite(KEYS.SETTINGS, DEFAULT_SETTINGS);
    return;
  }

  safeWrite(KEYS.SUBJECTS, INITIAL_SUBJECTS);
  safeWrite(KEYS.USERS, INITIAL_USERS);
  safeWrite(KEYS.DOUBTS, INITIAL_DOUBTS);
  safeWrite(KEYS.ANSWERS, INITIAL_ANSWERS);
  safeWrite(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  safeWrite(KEYS.SETTINGS, DEFAULT_SETTINGS);
  localStorage.setItem(KEYS.CURRENT_USER_ID, INITIAL_USERS[0].id);
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

export function resetDemoData() {
  safeWrite(KEYS.SUBJECTS, INITIAL_SUBJECTS);
  safeWrite(KEYS.USERS, INITIAL_USERS);
  safeWrite(KEYS.DOUBTS, INITIAL_DOUBTS);
  safeWrite(KEYS.ANSWERS, INITIAL_ANSWERS);
  safeWrite(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const currentSettings = getSettings();
  safeWrite(KEYS.SETTINGS, { ...DEFAULT_SETTINGS, theme: currentSettings.theme || 'dark' });
  localStorage.setItem(KEYS.CURRENT_USER_ID, INITIAL_USERS[0].id);
  localStorage.setItem(KEYS.INITIALIZED, 'true');
  sessionStorage.removeItem(SESSION_DRAFT_KEY);
}

// SessionStorage helpers for Ask Doubt draft persistence
export function saveSessionAskDraft(draft) {
  try {
    sessionStorage.setItem(SESSION_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore sessionStorage quota issues
  }
}

export function loadSessionAskDraft() {
  try {
    const raw = sessionStorage.getItem(SESSION_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSessionAskDraft() {
  try {
    sessionStorage.removeItem(SESSION_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

// Settings
export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...safeRead(KEYS.SETTINGS, DEFAULT_SETTINGS) };
}

export function updateSettings(patch) {
  const next = { ...getSettings(), ...patch };
  safeWrite(KEYS.SETTINGS, next);
  return next;
}

// Users & Demo Auth
export function getUsers() {
  return safeRead(KEYS.USERS, INITIAL_USERS);
}

export function getCurrentUser() {
  const users = getUsers();
  const id = localStorage.getItem(KEYS.CURRENT_USER_ID);
  if (!id) return null;
  return users.find((u) => u.id === id) || null;
}

export function loginDemoRole(role) {
  const users = getUsers();
  const match = users.find((u) => u.role === role) || users[0];
  if (match) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, match.id);
  }
  return match;
}

export function loginWithUserId(userId) {
  const users = getUsers();
  const match = users.find((u) => u.id === userId);
  if (match) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, match.id);
  }
  return match || null;
}

export function loginWithCredentials(email, role) {
  const users = getUsers();
  const normalized = (email || '').trim().toLowerCase();
  const byEmail = users.find((u) => u.email.toLowerCase() === normalized);
  if (byEmail) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, byEmail.id);
    return byEmail;
  }
  return loginDemoRole(role || 'student');
}

export function registerUser({ name, email, role, department }) {
  const users = getUsers();
  const cleanEmail = email.trim().toLowerCase();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    localStorage.setItem(KEYS.CURRENT_USER_ID, existing.id);
    return { user: existing, existed: true };
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    role: role || 'student',
    department: department?.trim() || 'Undergraduate Studies',
    bio: 'New DoubtSphere member ready to ask and learn collaboratively.',
    points: 20,
    acceptedAnswers: 0,
    answersContributed: 0,
    expertise: ['Data Structures'],
    followedTopics: ['Data Structures'],
    bookmarks: [],
    badges: [],
  };

  safeWrite(KEYS.USERS, [...users, newUser]);
  localStorage.setItem(KEYS.CURRENT_USER_ID, newUser.id);
  return { user: newUser, existed: false };
}

export function logoutUser() {
  localStorage.removeItem(KEYS.CURRENT_USER_ID);
}

export function updateUserProfile(userId, patch) {
  const users = getUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
  safeWrite(KEYS.USERS, updated);
  return updated.find((u) => u.id === userId) || null;
}

function awardUserPoints(userId, deltaPoints, extraPatch = {}) {
  if (!userId || userId === 'system-local-ai') return;
  const users = getUsers();
  const updated = users.map((u) => {
    if (u.id !== userId) return u;
    const points = Math.max(0, (u.points || 0) + deltaPoints);
    const acceptedAnswers = (u.acceptedAnswers || 0) + (extraPatch.acceptedDelta || 0);
    const answersContributed = (u.answersContributed || 0) + (extraPatch.answersDelta || 0);
    const generatedBadges = getBadgeCatalog(points, acceptedAnswers, answersContributed).map((b) => b.label);
    const mergedBadges = Array.from(new Set([...(u.badges || []), ...generatedBadges]));
    return {
      ...u,
      points,
      acceptedAnswers,
      answersContributed,
      badges: mergedBadges,
    };
  });
  safeWrite(KEYS.USERS, updated);
}

// Subjects & Topics
export function getSubjects() {
  return safeRead(KEYS.SUBJECTS, INITIAL_SUBJECTS);
}

export function addSubject({ name, description, color }) {
  const subjects = getSubjects();
  const trimmed = name.trim();
  if (!trimmed) return subjects;
  if (subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return subjects;

  const newSubj = {
    id: `subj-${Date.now()}`,
    name: trimmed,
    color: color || '#7c5cff',
    description: description?.trim() || 'Academic subject area.',
    topics: [{ id: `top-${Date.now()}`, name: 'General Concepts', subtopics: ['Fundamentals'] }],
  };
  const next = [...subjects, newSubj];
  safeWrite(KEYS.SUBJECTS, next);
  return next;
}

export function addTopicToSubject(subjectId, topicName, subtopicName) {
  const subjects = getSubjects();
  const next = subjects.map((subj) => {
    if (subj.id !== subjectId) return subj;
    const exists = subj.topics.some((t) => t.name.toLowerCase() === topicName.trim().toLowerCase());
    if (exists) return subj;
    return {
      ...subj,
      topics: [
        ...subj.topics,
        {
          id: `top-${Date.now()}`,
          name: topicName.trim(),
          subtopics: subtopicName?.trim() ? [subtopicName.trim()] : ['Core Concepts'],
        },
      ],
    };
  });
  safeWrite(KEYS.SUBJECTS, next);
  return next;
}

export function deleteTopicFromSubject(subjectId, topicId) {
  const subjects = getSubjects();
  const next = subjects.map((subj) => {
    if (subj.id !== subjectId) return subj;
    return {
      ...subj,
      topics: subj.topics.filter((t) => t.id !== topicId),
    };
  });
  safeWrite(KEYS.SUBJECTS, next);
  return next;
}

export function toggleFollowTopic(userId, topicName) {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  const followed = new Set(user.followedTopics || []);
  if (followed.has(topicName)) {
    followed.delete(topicName);
  } else {
    followed.add(topicName);
  }
  return updateUserProfile(userId, { followedTopics: Array.from(followed) });
}

// Doubts
export function getDoubts() {
  return safeRead(KEYS.DOUBTS, INITIAL_DOUBTS);
}

export function getDoubtById(id) {
  return getDoubts().find((d) => d.id === id) || null;
}

export function createDoubt({
  title,
  description,
  subject,
  topic,
  subtopic,
  imageUrl,
  isAnonymous,
  authorId,
}) {
  const doubts = getDoubts();
  const autoClassified = classifyQuestion(title, description, subject);
  const finalSubject = subject || autoClassified.subject;
  const finalTopic = topic || autoClassified.topic;
  const finalSubtopic = subtopic || autoClassified.subtopic;

  const users = getUsers();
  const matchedMentor = users.find(
    (u) =>
      u.role === 'mentor' &&
      (u.expertise || []).some((exp) => exp.toLowerCase() === finalTopic.toLowerCase())
  );

  const now = new Date().toISOString();
  const newDoubt = {
    id: `doubt-${Date.now()}`,
    title: title.trim(),
    description: description.trim(),
    subject: finalSubject,
    topic: finalTopic,
    subtopic: finalSubtopic,
    authorId,
    isAnonymous: Boolean(isAnonymous),
    imageUrl: imageUrl || '',
    createdAt: now,
    updatedAt: now,
    views: 1,
    votes: 1,
    votedBy: authorId ? [authorId] : [],
    status: 'open',
    acceptedAnswerId: null,
    assignedMentorId: matchedMentor ? matchedMentor.id : 'user-mentor-1',
  };

  safeWrite(KEYS.DOUBTS, [newDoubt, ...doubts]);
  awardUserPoints(authorId, 5);

  // Automatically produce a local AI-style draft for the Faculty Review Queue
  const settings = getSettings();
  if (settings.autoGenerateAIDraft !== false) {
    const aiDraft = generateLocalAIDraft(title, description, finalSubject, finalTopic);
    const answers = getAnswers();
    const draftAnswer = {
      id: `ans-ai-${Date.now()}`,
      doubtId: newDoubt.id,
      authorId: 'system-local-ai',
      authorRole: 'system',
      answerType: 'ai_draft',
      content: aiDraft.formattedText,
      votes: 0,
      upvotedBy: [],
      downvotedBy: [],
      isAccepted: false,
      facultyVerified: false,
      reviewStatus: 'pending_review',
      createdAt: now,
      comments: [],
    };
    safeWrite(KEYS.ANSWERS, [...answers, draftAnswer]);

    // Notify faculty of new AI draft in review queue
    users
      .filter((u) => u.role === 'faculty')
      .forEach((fac) => {
        addNotification({
          userId: fac.id,
          title: 'New AI Draft Ready for Review',
          message: `A local draft for "${newDoubt.title.slice(0, 56)}..." awaits verification.`,
          doubtId: newDoubt.id,
        });
      });
  }

  // Notify followers of this topic
  users.forEach((u) => {
    if (u.id !== authorId && (u.followedTopics || []).includes(finalTopic)) {
      addNotification({
        userId: u.id,
        title: `New doubt in ${finalTopic}`,
        message: `"${newDoubt.title.slice(0, 65)}" was posted in a topic you follow.`,
        doubtId: newDoubt.id,
      });
    }
  });

  clearSessionAskDraft();
  return newDoubt;
}

export function updateDoubt(doubtId, patch) {
  const doubts = getDoubts();
  const next = doubts.map((d) =>
    d.id === doubtId ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d
  );
  safeWrite(KEYS.DOUBTS, next);
  return next.find((d) => d.id === doubtId) || null;
}

export function deleteDoubt(doubtId) {
  const doubts = getDoubts().filter((d) => d.id !== doubtId);
  safeWrite(KEYS.DOUBTS, doubts);
  const answers = getAnswers().filter((a) => a.doubtId !== doubtId);
  safeWrite(KEYS.ANSWERS, answers);
}

export function incrementDoubtViews(doubtId) {
  const doubts = getDoubts();
  const next = doubts.map((d) => (d.id === doubtId ? { ...d, views: (d.views || 0) + 1 } : d));
  safeWrite(KEYS.DOUBTS, next);
}

export function toggleDoubtVote(doubtId, userId) {
  const doubts = getDoubts();
  const next = doubts.map((d) => {
    if (d.id !== doubtId) return d;
    const votedBy = new Set(d.votedBy || []);
    let votes = d.votes || 0;
    if (votedBy.has(userId)) {
      votedBy.delete(userId);
      votes = Math.max(0, votes - 1);
    } else {
      votedBy.add(userId);
      votes += 1;
    }
    return { ...d, votes, votedBy: Array.from(votedBy) };
  });
  safeWrite(KEYS.DOUBTS, next);
  return next.find((d) => d.id === doubtId);
}

export function toggleBookmark(userId, doubtId) {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  const marks = new Set(user.bookmarks || []);
  if (marks.has(doubtId)) {
    marks.delete(doubtId);
  } else {
    marks.add(doubtId);
  }
  return updateUserProfile(userId, { bookmarks: Array.from(marks) });
}

// Answers & Comments
export function getAnswers() {
  return safeRead(KEYS.ANSWERS, INITIAL_ANSWERS);
}

export function getAnswersForDoubt(doubtId) {
  return getAnswers().filter((a) => a.doubtId === doubtId);
}

export function addAnswer({ doubtId, authorId, authorRole, content, answerType }) {
  const answers = getAnswers();
  const doubt = getDoubtById(doubtId);
  const type =
    answerType ||
    (authorRole === 'mentor'
      ? 'mentor'
      : authorRole === 'faculty'
      ? 'faculty_verified'
      : 'peer');

  const isFacultyDirect = authorRole === 'faculty';
  const users = getUsers();
  const author = users.find((u) => u.id === authorId);

  const newAns = {
    id: `ans-${Date.now()}`,
    doubtId,
    authorId,
    authorRole,
    answerType: type,
    content: content.trim(),
    votes: 0,
    upvotedBy: [],
    downvotedBy: [],
    isAccepted: false,
    facultyVerified: isFacultyDirect,
    verifiedBy: isFacultyDirect ? author?.name : undefined,
    reviewStatus: 'approved',
    createdAt: new Date().toISOString(),
    comments: [],
  };

  safeWrite(KEYS.ANSWERS, [...answers, newAns]);
  awardUserPoints(authorId, authorRole === 'mentor' ? 15 : 10, { answersDelta: 1 });

  if (doubt && doubt.authorId !== authorId) {
    addNotification({
      userId: doubt.authorId,
      title: authorRole === 'mentor' ? 'Mentor Answered Your Doubt' : 'New Answer Posted',
      message: `${author?.name || 'A peer'} responded to "${doubt.title.slice(0, 60)}".`,
      doubtId,
    });
  }

  return newAns;
}

export function updateAnswer(answerId, content) {
  const answers = getAnswers();
  const next = answers.map((a) => (a.id === answerId ? { ...a, content: content.trim() } : a));
  safeWrite(KEYS.ANSWERS, next);
}

export function deleteAnswer(answerId) {
  const target = getAnswers().find((a) => a.id === answerId);
  const answers = getAnswers().filter((a) => a.id !== answerId);
  safeWrite(KEYS.ANSWERS, answers);
  if (target) {
    const doubt = getDoubtById(target.doubtId);
    if (doubt && doubt.acceptedAnswerId === answerId) {
      updateDoubt(doubt.id, { acceptedAnswerId: null, status: 'open' });
    }
  }
}

export function voteAnswer(answerId, userId, direction) {
  const answers = getAnswers();
  let authorRewardTarget = null;
  let rewardDelta = 0;

  const next = answers.map((a) => {
    if (a.id !== answerId) return a;
    const up = new Set(a.upvotedBy || []);
    const down = new Set(a.downvotedBy || []);

    if (direction === 'up') {
      if (up.has(userId)) {
        up.delete(userId);
        rewardDelta = -5;
      } else {
        up.add(userId);
        down.delete(userId);
        rewardDelta = 5;
      }
    } else if (direction === 'down') {
      if (down.has(userId)) {
        down.delete(userId);
      } else {
        down.add(userId);
        if (up.has(userId)) {
          up.delete(userId);
          rewardDelta = -5;
        }
      }
    }

    authorRewardTarget = a.authorId;
    return {
      ...a,
      upvotedBy: Array.from(up),
      downvotedBy: Array.from(down),
      votes: up.size - down.size,
    };
  });

  safeWrite(KEYS.ANSWERS, next);
  if (authorRewardTarget && rewardDelta !== 0) {
    awardUserPoints(authorRewardTarget, rewardDelta);
  }
}

export function acceptAnswer(doubtId, answerId) {
  const answers = getAnswers();
  let acceptedAuthorId = null;

  const nextAnswers = answers.map((a) => {
    if (a.doubtId !== doubtId) return a;
    const isNowAccepted = a.id === answerId;
    if (isNowAccepted && !a.isAccepted) {
      acceptedAuthorId = a.authorId;
    }
    return { ...a, isAccepted: isNowAccepted };
  });

  safeWrite(KEYS.ANSWERS, nextAnswers);
  updateDoubt(doubtId, { acceptedAnswerId: answerId, status: 'resolved' });

  if (acceptedAuthorId) {
    awardUserPoints(acceptedAuthorId, 25, { acceptedDelta: 1 });
    addNotification({
      userId: acceptedAuthorId,
      title: 'Answer Accepted!',
      message: 'Your explanation was marked as the accepted answer (+25 pts).',
      doubtId,
    });
  }
}

export function reviewFacultyAnswer(answerId, { action, editedContent, facultyName }) {
  const answers = getAnswers();
  const target = answers.find((a) => a.id === answerId);
  if (!target) return;

  const next = answers.map((a) => {
    if (a.id !== answerId) return a;
    if (action === 'approve') {
      return {
        ...a,
        content: editedContent !== undefined ? editedContent.trim() : a.content,
        facultyVerified: true,
        verifiedBy: facultyName || 'Faculty Reviewer',
        answerType: 'faculty_verified',
        reviewStatus: 'approved',
      };
    }
    if (action === 'reject') {
      return {
        ...a,
        facultyVerified: false,
        reviewStatus: 'rejected',
      };
    }
    return a;
  });

  safeWrite(KEYS.ANSWERS, next);

  const doubt = getDoubtById(target.doubtId);
  if (action === 'approve' && doubt) {
    addNotification({
      userId: doubt.authorId,
      title: 'Answer Verified by Faculty',
      message: `${facultyName || 'Faculty'} verified an answer for "${doubt.title.slice(0, 58)}".`,
      doubtId: doubt.id,
    });
  }
}

export function generateAndSaveAIDraftForDoubt(doubt) {
  const aiDraft = generateLocalAIDraft(doubt.title, doubt.description, doubt.subject, doubt.topic);
  const answers = getAnswers();
  const existingDraft = answers.find(
    (a) => a.doubtId === doubt.id && a.authorId === 'system-local-ai'
  );
  if (existingDraft) return existingDraft;

  const draftAnswer = {
    id: `ans-ai-${Date.now()}`,
    doubtId: doubt.id,
    authorId: 'system-local-ai',
    authorRole: 'system',
    answerType: 'ai_draft',
    content: aiDraft.formattedText,
    votes: 0,
    upvotedBy: [],
    downvotedBy: [],
    isAccepted: false,
    facultyVerified: false,
    reviewStatus: 'pending_review',
    createdAt: new Date().toISOString(),
    comments: [],
  };
  safeWrite(KEYS.ANSWERS, [...answers, draftAnswer]);
  return draftAnswer;
}

export function addCommentToAnswer(answerId, { authorId, isAnonymous, text }) {
  const answers = getAnswers();
  let targetDoubtId = null;
  let targetAnswerAuthorId = null;

  const next = answers.map((a) => {
    if (a.id !== answerId) return a;
    targetDoubtId = a.doubtId;
    targetAnswerAuthorId = a.authorId;
    const comment = {
      id: `com-${Date.now()}`,
      authorId,
      isAnonymous: Boolean(isAnonymous),
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    return { ...a, comments: [...(a.comments || []), comment] };
  });

  safeWrite(KEYS.ANSWERS, next);

  if (targetDoubtId && targetAnswerAuthorId && targetAnswerAuthorId !== authorId && targetAnswerAuthorId !== 'system-local-ai') {
    addNotification({
      userId: targetAnswerAuthorId,
      title: 'New Comment on Your Answer',
      message: text.trim().slice(0, 75),
      doubtId: targetDoubtId,
    });
  }
}

// Notifications
export function getNotifications(userId = null) {
  const list = safeRead(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  if (!userId) return list;
  return list
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addNotification({ userId, title, message, doubtId }) {
  const list = safeRead(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const next = [
    {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      title,
      message,
      doubtId: doubtId || null,
      read: false,
      createdAt: new Date().toISOString(),
    },
    ...list,
  ];
  safeWrite(KEYS.NOTIFICATIONS, next);
}

export function markNotificationRead(notificationId) {
  const list = safeRead(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const next = list.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
  safeWrite(KEYS.NOTIFICATIONS, next);
}

export function markAllNotificationsRead(userId) {
  const list = safeRead(KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  const next = list.map((n) => (n.userId === userId ? { ...n, read: true } : n));
  safeWrite(KEYS.NOTIFICATIONS, next);
}
