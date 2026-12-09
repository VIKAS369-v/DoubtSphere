import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import AnalyticsCharts from '../../components/charts/AnalyticsCharts';

export default function AnalyticsPage() {
  const { doubts, answers, subjects, users, settings } = useApp();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BarChart3 size={22} color="var(--accent-primary)" /> Faculty Analytics
          </h1>
          <p className="page-subtitle">
            All charts are computed dynamically from live LocalStorage data and update immediately as new doubts or answers are saved.
          </p>
        </div>
      </div>

      <AnalyticsCharts
        doubts={doubts}
        answers={answers}
        subjects={subjects}
        users={users}
        theme={settings.theme}
      />
    </div>
  );
}
