import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import DoubtCard from '../../components/common/DoubtCard';

export default function SavedAnswersPage() {
  const { doubts, currentUser } = useApp();
  const savedIds = new Set(currentUser?.bookmarks || []);
  const savedDoubts = doubts.filter((d) => savedIds.has(d.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Saved Answers & Bookmarks</h1>
          <p className="page-subtitle">
            Quick access to important discussions and verified solutions you bookmarked.
          </p>
        </div>
      </div>

      {savedDoubts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 44 }}>
          <Bookmark size={28} color="var(--text-muted)" style={{ marginBottom: 10 }} />
          <h3 style={{ marginBottom: 6 }}>No saved discussions yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            Click the bookmark icon on any doubt card or discussion page to save it here.
          </p>
          <Link to="/student/explore" className="btn btn-primary">
            Explore Doubts
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {savedDoubts.map((doubt) => (
            <DoubtCard key={doubt.id} doubt={doubt} />
          ))}
        </div>
      )}
    </div>
  );
}
