# DoubtSphere — Peer Doubt-Solving Platform

**Tagline:** *No question is too small. Every doubt deserves an answer.*

DoubtSphere is a complete, locally executable college demonstration platform built with **React**, **Vite**, **Three.js**, **Chart.js**, **Lucide Icons**, and browser **LocalStorage / SessionStorage**. Everything runs 100% locally with zero external databases, zero external APIs, and zero internet dependency once dependencies are installed.

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open the local URL printed in the terminal (typically `http://localhost:5173`).

### 3. Build for Production Preview
```bash
npm run build
npm run preview
```

---

## Key Features Implemented

1. **Anonymous Doubt Posting (`src/pages/student/AskDoubtPage.jsx`)**
   - Post questions with title, detailed description, subject, topic, optional compressed image attachment, and an **Anonymous Student** privacy toggle.
   - Public cards and discussions show `Anonymous Student` without exposing identity, while still allowing authors to edit or delete their own posts.

2. **Smart Topic Grouping & Duplicate Detection (`src/utils/classifier.js`)**
   - Rule-based local NLP classification automatically identifies Subject, Topic, and Subtopic (e.g., *"How does binary search work?"* -> `Computer Science -> Data Structures -> Searching Algorithms`).
   - Jaccard + keyword similarity highlights potential duplicate or related doubts in real time.

3. **Local AI-Style Answer Generator & 3D Orb (`src/utils/answerGenerator.js`, `src/components/three/AIAssistantOrb3D.jsx`)**
   - Generates structured educational drafts (Introduction, Step-by-Step Explanation, Example, Conclusion) from local templates, clearly labeled: *"AI-style draft — generated using local demonstration logic."*
   - Animated Three.js orb displays `idle`, `processing`, and `generated` states.

4. **3D Knowledge Universe (`src/components/three/KnowledgeUniverse3D.jsx`)**
   - Interactive Three.js visualization of Subjects and connected Topics with live doubt counts and smooth camera focus transitions.
   - Includes a clean 2D fallback for mobile viewports and low-power mode.

5. **Role-Based Dashboards (`Student`, `Mentor`, `Faculty`)**
   - **Student:** Overview KPIs, Ask Doubt, Explore Doubts (search, subject/topic/status filters), Subjects, Knowledge Universe, My Doubts, Saved Answers, Notifications, Profile, Settings.
   - **Mentor:** Mentor Dashboard, Assigned Doubts, Answer Doubts queue, Profile & recognition.
   - **Faculty:** Overview, **Review AI Drafts** queue (edit, approve with **Faculty Verified** badge, or reject), Manage Doubts, Manage Topics, **Chart.js Analytics** driven by live LocalStorage data, Settings.

6. **Persistent LocalStorage Layer (`src/utils/storage.js`)**
   - First-launch demo seeding in `src/utils/seedData.js`.
   - All changes persist across refreshes; **Reset Demo Data** is available under Settings.

---

## Project Structure

```text
src/
├── components/
│   ├── charts/AnalyticsCharts.jsx
│   ├── common/ (DoubtCard, LeaderboardWidget, Toast)
│   ├── layout/ (DashboardShell, PublicNavbar, PublicFooter)
│   └── three/ (KnowledgeUniverse3D, AIAssistantOrb3D)
├── context/AppContext.jsx
├── pages/
│   ├── public/ (LandingPage, LoginPage, RegisterPage, AboutPage)
│   ├── student/ (StudentDashboard, AskDoubtPage, SubjectsPage, MyDoubtsPage, SavedAnswersPage)
│   ├── mentor/ (MentorDashboard, AssignedDoubtsPage, AnswerDoubtsPage)
│   ├── faculty/ (FacultyDashboard, ReviewDraftsPage, ManageDoubtsPage, ManageTopicsPage, AnalyticsPage)
│   └── shared/ (ExploreDoubtsPage, DoubtDetailPage, KnowledgeUniversePage, NotificationsPage, ProfilePage, SettingsPage)
├── styles/ (theme.css, layout.css, components.css)
└── utils/ (seedData.js, storage.js, classifier.js, answerGenerator.js, helpers.js)
```
