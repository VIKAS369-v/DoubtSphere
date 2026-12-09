import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import KnowledgeUniverse3D from '../../components/three/KnowledgeUniverse3D';

export default function KnowledgeUniversePage() {
  const { subjects, doubts, settings } = useApp();
  const [selectedSubject, setSelectedSubject] = useState(null);
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Compass size={22} color="var(--accent-primary)" /> 3D Knowledge Universe
          </h1>
          <p className="page-subtitle">
            Interact with academic subjects and topic clusters. Click a subject to focus camera or jump straight to its doubts.
          </p>
        </div>
      </div>

      <KnowledgeUniverse3D
        subjects={subjects}
        doubts={doubts}
        height={540}
        reduced3D={settings.reduced3D}
        onSelectSubject={(subj) => setSelectedSubject(subj)}
        onSelectTopic={(topic) =>
          navigate(`/student/explore?topic=${encodeURIComponent(topic.name)}`)
        }
      />

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: '1.05rem' }}>
            {selectedSubject ? `${selectedSubject.name} Topics` : 'All Subjects Overview'}
          </h2>
          {selectedSubject && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate(`/student/explore?subject=${encodeURIComponent(selectedSubject.name)}`)}
            >
              Explore {selectedSubject.name} Doubts <ArrowRight size={13} />
            </button>
          )}
        </div>

        <div className="grid-3" style={{ gap: 12 }}>
          {(selectedSubject ? [selectedSubject] : subjects).map((subj) => (
            <div
              key={subj.id}
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: subj.color }} />
                <strong style={{ fontSize: '0.92rem' }}>{subj.name}</strong>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(subj.topics || []).map((topic) => {
                  const count = doubts.filter((d) => d.topic === topic.name).length;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      className="badge badge-neutral"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/student/explore?topic=${encodeURIComponent(topic.name)}`)}
                    >
                      {topic.name} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
