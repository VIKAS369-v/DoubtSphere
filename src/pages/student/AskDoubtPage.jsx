import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bot,
  ImagePlus,
  Lock,
  Send,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { classifyQuestion, findSimilarDoubts } from '../../utils/classifier';
import { generateLocalAIDraft } from '../../utils/answerGenerator';
import { compressImageFile } from '../../utils/helpers';
import { loadSessionAskDraft, saveSessionAskDraft } from '../../utils/storage';
import AIAssistantOrb3D from '../../components/three/AIAssistantOrb3D';

export default function AskDoubtPage() {
  const { subjects, doubts, createDoubt } = useApp();
  const navigate = useNavigate();

  const initialDraft = loadSessionAskDraft();
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [subject, setSubject] = useState(initialDraft?.subject || '');
  const [topic, setTopic] = useState(initialDraft?.topic || '');
  const [isAnonymous, setIsAnonymous] = useState(initialDraft?.isAnonymous ?? true);
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [orbState, setOrbState] = useState('idle');
  const [previewDraft, setPreviewDraft] = useState(null);

  // Save draft to SessionStorage temporarily while typing
  useEffect(() => {
    saveSessionAskDraft({ title, description, subject, topic, isAnonymous });
  }, [title, description, subject, topic, isAnonymous]);

  const autoClassification = useMemo(
    () => classifyQuestion(title, description, subject),
    [title, description, subject]
  );

  const effectiveSubject = subject || autoClassification.subject;
  const activeSubjectObj = useMemo(
    () => subjects.find((s) => s.name === effectiveSubject) || subjects[0],
    [subjects, effectiveSubject]
  );

  const availableTopics = activeSubjectObj?.topics || [];
  const effectiveTopic = topic || autoClassification.topic || availableTopics[0]?.name || 'General Concepts';

  const similarDoubts = useMemo(
    () => findSimilarDoubts(title, description, doubts, null, 3),
    [title, description, doubts]
  );

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 760);
      setImageUrl(dataUrl);
    } catch {
      setError('Unable to process the selected image. Please try a PNG or JPG.');
    }
  };

  const handlePreviewAI = () => {
    if (!title.trim()) {
      setError('Enter a question title first so the local generator can inspect your topic.');
      return;
    }
    setError('');
    setOrbState('processing');
    setTimeout(() => {
      const draft = generateLocalAIDraft(title, description, effectiveSubject, effectiveTopic);
      setPreviewDraft(draft);
      setOrbState('generated');
    }, 600);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim().length < 8) {
      setError('Please enter a clearer question title (at least 8 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please describe your doubt in a bit more detail (at least 15 characters).');
      return;
    }
    setError('');
    const created = createDoubt({
      title,
      description,
      subject: effectiveSubject,
      topic: effectiveTopic,
      subtopic: autoClassification.subtopic,
      imageUrl,
      isAnonymous,
    });
    navigate(`/doubt/${created.id}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Ask a Doubt</h1>
          <p className="page-subtitle">
            Post anonymously or openly. Smart topic grouping and duplicate matching run locally as you type.
          </p>
        </div>
      </div>

      <div className="dashboard-split">
        <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {error && (
            <div className="badge badge-rose" style={{ padding: '9px 12px', borderRadius: 8, width: '100%' }}>
              <AlertTriangle size={14} /> {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="doubt-title">
              <span>Question Title *</span>
              <span className="form-hint">{title.length}/160</span>
            </label>
            <input
              id="doubt-title"
              type="text"
              maxLength={160}
              className="input"
              placeholder='e.g., "How does binary search work?" or "Explain binary search tree insertion."'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="doubt-desc">Detailed Description *</label>
            <textarea
              id="doubt-desc"
              className="textarea"
              rows={5}
              placeholder="Share what you tried, where you got stuck, or an example input..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="doubt-subject">
                <span>Subject</span>
                <span className="form-hint">Auto: {autoClassification.subject}</span>
              </label>
              <select
                id="doubt-subject"
                className="select"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setTopic('');
                }}
              >
                <option value="">Auto-detect ({autoClassification.subject})</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="doubt-topic">
                <span>Topic</span>
                <span className="form-hint">Auto: {autoClassification.topic}</span>
              </label>
              <select
                id="doubt-topic"
                className="select"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="">Auto-detect ({autoClassification.topic})</option>
                {availableTopics.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Image Upload */}
          <div className="form-group">
            <label className="form-label">Optional Image Attachment (Diagram / Notes)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <ImagePlus size={14} /> Upload Image
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setImageUrl('')}
                >
                  <Trash2 size={13} /> Remove Image
                </button>
              )}
            </div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Doubt attachment preview"
                style={{
                  marginTop: 8,
                  maxHeight: 210,
                  width: 'fit-content',
                  borderRadius: 10,
                  border: '1px solid var(--border-default)',
                }}
              />
            )}
          </div>

          {/* Anonymous Toggle */}
          <div className="toggle-row">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: '0.9rem' }}>
                <Lock size={15} color="var(--accent-primary)" />
                <span>Post Anonymously</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {isAnonymous
                  ? 'Your public post will display "Anonymous Student". Your real identity is hidden.'
                  : 'Your profile name will be visible to peers and mentors.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isAnonymous}
              className={`switch ${isAnonymous ? 'on' : ''}`}
              onClick={() => setIsAnonymous((v) => !v)}
            >
              <span className="switch-knob" />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingTop: 4 }}>
            <button type="button" className="btn btn-secondary" onClick={handlePreviewAI}>
              <Bot size={15} /> Preview Local AI Draft
            </button>
            <button type="submit" className="btn btn-primary btn-lg">
              <Send size={15} /> Publish Doubt
            </button>
          </div>
        </form>

        {/* Right Intelligence Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Smart Topic Grouping Live Box */}
          <div className="card-depth">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Zap size={16} color="var(--cyan)" />
              <h3 style={{ fontSize: '0.98rem' }}>Smart Topic Grouping</h3>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              Rule-based local classification updates automatically as you type:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subject</span>
                <span className="badge badge-violet">{effectiveSubject}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Topic</span>
                <span className="badge badge-cyan">{effectiveTopic}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtopic</span>
                <span className="badge badge-neutral">{autoClassification.subtopic}</span>
              </div>
            </div>
            {autoClassification.matchedKeywords.length > 0 && (
              <div style={{ marginTop: 10, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Matched rules: {autoClassification.matchedKeywords.join(', ')}
              </div>
            )}
          </div>

          {/* 3D AI Assistant Orb Preview */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
              <Sparkles size={15} color="var(--accent-primary)" />
              <h3 style={{ fontSize: '0.96rem' }}>Local Assistant Orb</h3>
            </div>
            <AIAssistantOrb3D state={orbState} size={116} />
            <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginTop: 10 }}>
              Publishing automatically creates a local draft in the Faculty Review Queue.
            </p>

            {previewDraft && (
              <div
                style={{
                  marginTop: 14,
                  textAlign: 'left',
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-accent)',
                  fontSize: '0.81rem',
                }}
              >
                <div className="badge badge-cyan" style={{ marginBottom: 8 }}>
                  {previewDraft.disclaimer}
                </div>
                <p style={{ marginBottom: 6 }}>
                  <strong>Introduction:</strong> {previewDraft.introduction}
                </p>
                <p style={{ marginBottom: 6 }}>
                  <strong>Example:</strong> {previewDraft.example}
                </p>
              </div>
            )}
          </div>

          {/* Duplicate / Similar Doubts Matcher */}
          <div className="card">
            <h3 style={{ fontSize: '0.96rem', marginBottom: 6 }}>Similar Existing Doubts</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
              Local keyword similarity checks if someone already asked this:
            </p>
            {similarDoubts.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Start typing a title to check for similar discussions.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {similarDoubts.map(({ doubt, similarity }) => (
                  <button
                    key={doubt.id}
                    type="button"
                    onClick={() => navigate(`/doubt/${doubt.id}`)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface-elevated)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="badge badge-neutral">{doubt.topic}</span>
                      <span className="badge badge-amber">{similarity}% match</span>
                    </div>
                    <div style={{ fontSize: '0.83rem', fontWeight: 600 }}>{doubt.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
