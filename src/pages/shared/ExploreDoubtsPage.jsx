import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageSquarePlus, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';

export default function ExploreDoubtsPage() {
  const { doubts, answers, subjects, currentUser } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subjectFilter, setSubjectFilter] = useState(searchParams.get('subject') || 'All');
  const [topicFilter, setTopicFilter] = useState(searchParams.get('topic') || 'All');
  const [tab, setTab] = useState('all');

  useEffect(() => {
    const qParam = searchParams.get('q');
    const sParam = searchParams.get('subject');
    const tParam = searchParams.get('topic');
    if (qParam !== null) setQuery(qParam);
    if (sParam !== null) setSubjectFilter(sParam);
    if (tParam !== null) setTopicFilter(tParam);
  }, [searchParams]);

  const availableTopics = useMemo(() => {
    if (subjectFilter === 'All') {
      return subjects.flatMap((s) => s.topics || []);
    }
    const found = subjects.find((s) => s.name === subjectFilter);
    return found?.topics || [];
  }, [subjects, subjectFilter]);

  const filteredDoubts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = doubts.filter((d) => {
      if (subjectFilter !== 'All' && d.subject !== subjectFilter) return false;
      if (topicFilter !== 'All' && d.topic !== topicFilter) return false;

      if (q) {
        const hay = `${d.title} ${d.description} ${d.subject} ${d.topic} ${d.subtopic || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const dAnswers = answers.filter((a) => a.doubtId === d.id && a.reviewStatus === 'approved');
      if (tab === 'unanswered') return dAnswers.length === 0;
      if (tab === 'resolved') return d.status === 'resolved';
      if (tab === 'verified') return dAnswers.some((a) => a.facultyVerified);
      return true;
    });

    if (tab === 'popular') {
      return [...list].sort((a, b) => (b.votes || 0) - (a.votes || 0));
    }
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [doubts, answers, query, subjectFilter, topicFilter, tab]);

  const clearFilters = () => {
    setQuery('');
    setSubjectFilter('All');
    setTopicFilter('All');
    setTab('all');
    setSearchParams({});
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Explore Doubts</h1>
          <p className="page-subtitle">
            Browse questions across subjects, filter by verification status, and contribute peer explanations.
          </p>
        </div>
        {currentUser?.role === 'student' && (
          <Link to="/student/ask" className="btn btn-primary">
            <MessageSquarePlus size={15} /> Ask a Doubt
          </Link>
        )}
      </div>

      {/* Search & Select Filters */}
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search questions, algorithms, topics, keywords..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ flex: '0 1 200px' }}
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setTopicFilter('All');
            }}
            aria-label="Filter by subject"
          >
            <option value="All">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>

          <select
            className="select"
            style={{ flex: '0 1 200px' }}
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            aria-label="Filter by topic"
          >
            <option value="All">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>

          {(query || subjectFilter !== 'All' || topicFilter !== 'All' || tab !== 'all') && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div className="tabs">
          {[
            { key: 'all', label: 'All' },
            { key: 'unanswered', label: 'Unanswered' },
            { key: 'recent', label: 'Recently Posted' },
            { key: 'popular', label: 'Most Popular' },
            { key: 'resolved', label: 'Resolved' },
            { key: 'verified', label: 'Faculty Verified' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`tab-btn ${tab === item.key ? 'active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        Showing {filteredDoubts.length} {filteredDoubts.length === 1 ? 'discussion' : 'discussions'}
      </div>

      {filteredDoubts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 44 }}>
          <h3 style={{ marginBottom: 6 }}>No matching doubts found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            Try adjusting your filters or ask a new question for the community.
          </p>
          <button type="button" className="btn btn-secondary" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredDoubts.map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} />
          ))}
        </div>
      )}
    </div>
  );
}
