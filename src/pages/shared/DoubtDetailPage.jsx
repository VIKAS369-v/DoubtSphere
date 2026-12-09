import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  Edit3,
  GraduationCap,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime, getInitials } from '../../utils/helpers';
import { findSimilarDoubts } from '../../utils/classifier';
import { AI_DRAFT_DISCLAIMER, generateLocalAIDraft } from '../../utils/answerGenerator';
import AIAssistantOrb3D from '../../components/three/AIAssistantOrb3D';

export default function DoubtDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    doubts,
    answers,
    users,
    currentUser,
    recordDoubtView,
    toggleDoubtHelpful,
    toggleBookmarkDoubt,
    editDoubt,
    removeDoubt,
    postAnswer,
    editAnswer,
    removeAnswer,
    voteOnAnswer,
    markAcceptedAnswer,
    postComment,
    reviewDraft,
  } = useApp();

  const doubt = doubts.find((d) => d.id === id);

  const [answerText, setAnswerText] = useState('');
  const [editingDoubt, setEditingDoubt] = useState(false);
  const [doubtTitleInput, setDoubtTitleInput] = useState('');
  const [doubtDescInput, setDoubtDescInput] = useState('');
  const [editingAnsId, setEditingAnsId] = useState(null);
  const [editAnsText, setEditAnsText] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [anonComment, setAnonComment] = useState(false);
  const [orbState, setOrbState] = useState('idle');
  const [localPreviewDraft, setLocalPreviewDraft] = useState(null);

  useEffect(() => {
    if (id) recordDoubtView(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const doubtAnswers = useMemo(() => {
    const all = answers.filter((a) => a.doubtId === id && a.reviewStatus !== 'rejected');
    // Faculty sees pending AI drafts inline; students see approved/peer/mentor answers
    // (or verified AI drafts once faculty approves them)
    const visible =
      currentUser?.role === 'faculty'
        ? all
        : all.filter((a) => a.reviewStatus !== 'pending_review');

    return [...visible].sort((a, b) => {
      if (a.isAccepted !== b.isAccepted) return a.isAccepted ? -1 : 1;
      if (a.facultyVerified !== b.facultyVerified) return a.facultyVerified ? -1 : 1;
      return (b.votes || 0) - (a.votes || 0);
    });
  }, [answers, id, currentUser]);

  const pendingDraftCount = useMemo(
    () =>
      answers.filter(
        (a) => a.doubtId === id && a.answerType === 'ai_draft' && a.reviewStatus === 'pending_review'
      ).length,
    [answers, id]
  );

  const relatedDoubts = useMemo(() => {
    if (!doubt) return [];
    return findSimilarDoubts(doubt.title, doubt.description, doubts, doubt.id, 4);
  }, [doubt, doubts]);

  if (!doubt) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <h2 style={{ marginBottom: 8 }}>Doubt not found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          This thread may have been deleted from LocalStorage.
        </p>
        <Link to="/student/explore" className="btn btn-primary">
          Back to Explore Doubts
        </Link>
      </div>
    );
  }

  const author = users.find((u) => u.id === doubt.authorId);
  const isOwner = currentUser?.id === doubt.authorId;
  const isSaved = (currentUser?.bookmarks || []).includes(doubt.id);
  const hasVotedDoubt = (doubt.votedBy || []).includes(currentUser?.id);
  const publicAuthorLabel = doubt.isAnonymous ? 'Anonymous Student' : author?.name || 'Student';

  const handleDoubtEditSubmit = (e) => {
    e.preventDefault();
    editDoubt(doubt.id, { title: doubtTitleInput, description: doubtDescInput });
    setEditingDoubt(false);
  };

  const handleAnswerSubmit = (e) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    postAnswer(doubt.id, answerText);
    setAnswerText('');
  };

  const handleGenerateLocalDraft = () => {
    setOrbState('processing');
    setTimeout(() => {
      const draft = generateLocalAIDraft(doubt.title, doubt.description, doubt.subject, doubt.topic);
      setLocalPreviewDraft(draft);
      setOrbState('generated');
    }, 550);
  };

  const getAnswerTypeBadge = (ans) => {
    if (ans.facultyVerified || ans.answerType === 'faculty_verified') {
      return (
        <span className="badge badge-emerald">
          <ShieldCheck size={12} /> Faculty Verified Answer
        </span>
      );
    }
    if (ans.answerType === 'mentor' || ans.authorRole === 'mentor') {
      return (
        <span className="badge badge-amber">
          <GraduationCap size={12} /> Mentor Answer
        </span>
      );
    }
    if (ans.answerType === 'ai_draft') {
      return (
        <span className="badge badge-violet">
          <Bot size={12} /> AI Draft
        </span>
      );
    }
    return (
      <span className="badge badge-cyan">
        <UserCheck size={12} /> Peer Answer
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(-1)}
          style={{ paddingLeft: 4 }}
        >
          <ArrowLeft size={15} /> Back to discussions
        </button>
      </div>

      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Question Card */}
          <div className="card-depth">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-violet">{doubt.subject}</span>
                <span className="badge badge-neutral">{doubt.topic}</span>
                {doubt.subtopic && <span className="badge badge-neutral">{doubt.subtopic}</span>}
              </div>

              <span className={`badge ${doubt.status === 'resolved' ? 'badge-emerald' : 'badge-amber'}`}>
                {doubt.status === 'resolved' ? 'Resolved' : 'Open Discussion'}
              </span>
            </div>

            {editingDoubt ? (
              <form onSubmit={handleDoubtEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input
                  className="input"
                  value={doubtTitleInput}
                  onChange={(e) => setDoubtTitleInput(e.target.value)}
                  required
                />
                <textarea
                  className="textarea"
                  rows={4}
                  value={doubtDescInput}
                  onChange={(e) => setDoubtDescInput(e.target.value)}
                  required
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingDoubt(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h1 style={{ fontSize: '1.45rem', lineHeight: 1.3, marginBottom: 12 }}>{doubt.title}</h1>
                <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', whiteSpace: 'pre-line', lineHeight: 1.65 }}>
                  {doubt.description}
                </p>
              </>
            )}

            {doubt.imageUrl && (
              <img
                src={doubt.imageUrl}
                alt="Attached question reference"
                style={{
                  marginTop: 14,
                  maxWidth: '100%',
                  maxHeight: 340,
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                }}
              />
            )}

            <div className="divider" />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className={`avatar ${doubt.isAnonymous ? 'avatar-anon' : ''}`}>
                  {doubt.isAnonymous ? <UserX size={15} /> : getInitials(publicAuthorLabel)}
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    {doubt.isAnonymous && <Lock size={12} color="var(--text-muted)" />}
                    {publicAuthorLabel}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Asked {formatRelativeTime(doubt.createdAt)} · {doubt.views || 1} views
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${hasVotedDoubt ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggleDoubtHelpful(doubt.id)}
                >
                  <ThumbsUp size={13} /> Helpful ({doubt.votes || 0})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${isSaved ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggleBookmarkDoubt(doubt.id)}
                >
                  <Bookmark size={13} /> {isSaved ? 'Saved' : 'Bookmark'}
                </button>
                {isOwner && !editingDoubt && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setDoubtTitleInput(doubt.title);
                        setDoubtDescInput(doubt.description);
                        setEditingDoubt(true);
                      }}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        removeDoubt(doubt.id);
                        navigate('/student/explore');
                      }}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Pending Faculty Review Notice for Students */}
          {pendingDraftCount > 0 && currentUser?.role !== 'faculty' && (
            <div
              className="card"
              style={{
                padding: '12px 16px',
                borderColor: 'var(--border-accent)',
                background: 'var(--accent-soft)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: '0.85rem' }}>
                A local AI-style draft was generated for this doubt and is currently in the <strong>Faculty Review Queue</strong> awaiting verification.
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleGenerateLocalDraft}>
                <Bot size={13} /> Preview Draft Locally
              </button>
            </div>
          )}

          {/* Answers List */}
          <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ fontSize: '1.15rem' }}>
              {doubtAnswers.length} {doubtAnswers.length === 1 ? 'Answer' : 'Answers'}
            </h2>

            {doubtAnswers.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 30 }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No peer or verified answers yet. Be the first to help or generate a local draft on the right!
                </p>
              </div>
            ) : (
              doubtAnswers.map((ans) => {
                const ansAuthor = users.find((u) => u.id === ans.authorId);
                const canModifyAnswer = currentUser?.id === ans.authorId;
                const canAccept =
                  currentUser &&
                  (currentUser.id === doubt.authorId ||
                    currentUser.role === 'faculty' ||
                    currentUser.role === 'mentor');
                const upvoted = (ans.upvotedBy || []).includes(currentUser?.id);
                const downvoted = (ans.downvotedBy || []).includes(currentUser?.id);

                return (
                  <div
                    key={ans.id}
                    className="card"
                    style={{
                      borderColor: ans.isAccepted
                        ? 'var(--emerald)'
                        : ans.facultyVerified
                        ? 'rgba(16,185,129,0.45)'
                        : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {getAnswerTypeBadge(ans)}
                        {ans.isAccepted && (
                          <span className="badge badge-emerald">
                            <CheckCircle2 size={12} /> Accepted Solution
                          </span>
                        )}
                        {ans.reviewStatus === 'pending_review' && (
                          <span className="badge badge-amber">Pending Faculty Review</span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {formatRelativeTime(ans.createdAt)}
                      </span>
                    </div>

                    {ans.answerType === 'ai_draft' && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', marginBottom: 10, fontWeight: 600 }}>
                        {AI_DRAFT_DISCLAIMER}
                      </div>
                    )}

                    {editingAnsId === ans.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <textarea
                          className="textarea"
                          rows={4}
                          value={editAnsText}
                          onChange={(e) => setEditAnsText(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingAnsId(null)}>
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              editAnswer(ans.id, editAnsText);
                              setEditingAnsId(null);
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.94rem', color: 'var(--text-primary)', whiteSpace: 'pre-line', lineHeight: 1.65 }}>
                        {ans.content}
                      </div>
                    )}

                    {/* Author + Voting + Actions */}
                    <div className="divider" />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                          {ans.authorId === 'system-local-ai'
                            ? 'AI'
                            : getInitials(ansAuthor?.name || 'U')}
                        </div>
                        <div style={{ fontSize: '0.82rem' }}>
                          <strong>
                            {ans.authorId === 'system-local-ai'
                              ? 'Local Answer Generator'
                              : ansAuthor?.name || 'Contributor'}
                          </strong>
                          {ans.verifiedBy && (
                            <span style={{ color: 'var(--emerald)', marginLeft: 6, fontSize: '0.76rem' }}>
                              · Verified by {ans.verifiedBy}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => voteOnAnswer(ans.id, 'up')}
                          title="Upvote answer"
                        >
                          <ThumbsUp size={13} /> {ans.votes || 0}
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${downvoted ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => voteOnAnswer(ans.id, 'down')}
                          title="Downvote answer"
                        >
                          <ThumbsDown size={13} />
                        </button>

                        {canAccept && !ans.isAccepted && ans.reviewStatus !== 'pending_review' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => markAcceptedAnswer(doubt.id, ans.id)}
                          >
                            <Check size={13} /> Accept Answer
                          </button>
                        )}

                        {currentUser?.role === 'faculty' && ans.reviewStatus === 'pending_review' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => reviewDraft(ans.id, 'approve')}
                            >
                              <ShieldCheck size={13} /> Approve & Verify
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => reviewDraft(ans.id, 'reject')}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {canModifyAnswer && (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                setEditingAnsId(ans.id);
                                setEditAnsText(ans.content);
                              }}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => removeAnswer(ans.id)}
                            >
                              <Trash2 size={13} color="var(--rose)" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Comments Thread */}
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px dashed var(--border-subtle)' }}>
                      {(ans.comments || []).length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                          {ans.comments.map((com) => {
                            const cAuthor = users.find((u) => u.id === com.authorId);
                            return (
                              <div
                                key={com.id}
                                style={{
                                  padding: '8px 12px',
                                  borderRadius: 8,
                                  background: 'var(--bg-surface-elevated)',
                                  fontSize: '0.82rem',
                                }}
                              >
                                <span style={{ fontWeight: 600 }}>
                                  {com.isAnonymous ? 'Anonymous Student' : cAuthor?.name || 'Peer'}:
                                </span>{' '}
                                <span style={{ color: 'var(--text-secondary)' }}>{com.text}</span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginLeft: 8 }}>
                                  {formatRelativeTime(com.createdAt)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          className="input"
                          style={{ flex: '1 1 220px', padding: '7px 10px', fontSize: '0.83rem' }}
                          placeholder="Add a clarifying comment..."
                          value={commentInputs[ans.id] || ''}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({ ...prev, [ans.id]: e.target.value }))
                          }
                        />
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          <input
                            type="checkbox"
                            checked={anonComment}
                            onChange={(e) => setAnonComment(e.target.checked)}
                          />
                          Anon
                        </label>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            const txt = commentInputs[ans.id] || '';
                            if (!txt.trim()) return;
                            postComment(ans.id, txt, anonComment);
                            setCommentInputs((prev) => ({ ...prev, [ans.id]: '' }));
                          }}
                        >
                          <MessageCircle size={13} /> Comment
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {/* Write Answer Form */}
          <form className="card" onSubmit={handleAnswerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: '1.05rem' }}>
              Write a {currentUser?.role === 'mentor' ? 'Mentor' : currentUser?.role === 'faculty' ? 'Faculty Verified' : 'Peer'} Answer
            </h3>
            <textarea
              className="textarea"
              rows={5}
              placeholder="Share a clear step-by-step explanation, intuition, or example..."
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              required
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Posting as <strong>{currentUser?.name}</strong> ({currentUser?.role})
              </span>
              <button type="submit" className="btn btn-primary">
                <Send size={14} /> Post Answer
              </button>
            </div>
          </form>
        </div>

        {/* Right Sidebar: Local AI Draft Helper & Related Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card-depth" style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '0.98rem', marginBottom: 4 }}>Local AI-Style Assistant</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
              Offline template-driven study draft
            </p>
            <AIAssistantOrb3D state={orbState} size={112} />
            <div style={{ marginTop: 12 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleGenerateLocalDraft}>
                <Bot size={14} /> Generate Local Study Draft
              </button>
            </div>

            {localPreviewDraft && (
              <div
                style={{
                  marginTop: 14,
                  textAlign: 'left',
                  padding: 12,
                  borderRadius: 10,
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-accent)',
                  fontSize: '0.82rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <span className="badge badge-violet" style={{ whiteSpace: 'normal', lineHeight: 1.35 }}>
                  {localPreviewDraft.disclaimer}
                </span>
                <div>
                  <strong>Introduction:</strong> {localPreviewDraft.introduction}
                </div>
                <div>
                  <strong>Steps:</strong>
                  <ol style={{ margin: '4px 0 0 18px', padding: 0 }}>
                    {localPreviewDraft.steps.map((st, idx) => (
                      <li key={idx} style={{ marginBottom: 3 }}>{st}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <strong>Example:</strong> {localPreviewDraft.example}
                </div>
                <div>
                  <strong>Conclusion:</strong> {localPreviewDraft.conclusion}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.98rem', marginBottom: 10 }}>Related Questions</h3>
            {relatedDoubts.length === 0 ? (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>No closely related questions yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {relatedDoubts.map(({ doubt: rel, similarity }) => (
                  <Link
                    key={rel.id}
                    to={`/doubt/${rel.id}`}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      display: 'block',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="badge badge-neutral">{rel.topic}</span>
                      <span style={{ fontSize: '0.73rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                        {similarity}% similar
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{rel.title}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
