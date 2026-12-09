import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Faculty Analytics Charts powered by Chart.js and live LocalStorage data.
 */
export default function AnalyticsCharts({ doubts = [], answers = [], subjects = [], users = [], theme = 'dark' }) {
  const textColor = theme === 'dark' ? '#94a3b8' : '#475569';
  const gridColor = theme === 'dark' ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';

  const commonOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: textColor, font: { family: 'Inter, sans-serif', size: 12 } },
        },
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 11 } },
          grid: { color: gridColor },
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, precision: 0, font: { size: 11 } },
          grid: { color: gridColor },
        },
      },
    }),
    [textColor, gridColor]
  );

  // 1. Doubts by Subject
  const bySubjectData = useMemo(() => {
    const labels = subjects.map((s) => s.name);
    const counts = labels.map((name) => doubts.filter((d) => d.subject === name).length);
    return {
      labels,
      datasets: [
        {
          label: 'Total Doubts',
          data: counts,
          backgroundColor: subjects.map((s) => s.color || '#7c5cff'),
          borderRadius: 6,
        },
      ],
    };
  }, [subjects, doubts]);

  // 2. Resolved vs Unresolved Doubts
  const resolutionData = useMemo(() => {
    const resolved = doubts.filter((d) => d.status === 'resolved').length;
    const unresolved = doubts.length - resolved;
    return {
      labels: ['Resolved', 'Open / Pending'],
      datasets: [
        {
          data: [resolved, unresolved],
          backgroundColor: ['#10b981', '#f59e0b'],
          borderWidth: 0,
        },
      ],
    };
  }, [doubts]);

  // 3. Most Confusing Topics (weighted by open doubts + total doubts)
  const confusingTopicsData = useMemo(() => {
    const topicMap = {};
    doubts.forEach((d) => {
      if (!topicMap[d.topic]) topicMap[d.topic] = { total: 0, open: 0 };
      topicMap[d.topic].total += 1;
      if (d.status !== 'resolved') topicMap[d.topic].open += 1;
    });
    const sorted = Object.entries(topicMap)
      .sort((a, b) => b[1].open * 2 + b[1].total - (a[1].open * 2 + a[1].total))
      .slice(0, 6);

    return {
      labels: sorted.map(([topic]) => topic),
      datasets: [
        {
          label: 'Total Doubts',
          data: sorted.map(([, v]) => v.total),
          backgroundColor: 'rgba(124, 92, 255, 0.78)',
          borderRadius: 6,
        },
        {
          label: 'Still Unresolved',
          data: sorted.map(([, v]) => v.open),
          backgroundColor: 'rgba(244, 63, 94, 0.75)',
          borderRadius: 6,
        },
      ],
    };
  }, [doubts]);

  // 4. Weekly Doubt Activity (last 7 days computed from createdAt timestamps)
  const weeklyActivityData = useMemo(() => {
    const days = [];
    const counts = [];
    const ansCounts = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date(Date.now() - i * 86400000);
      const dayKey = date.toISOString().slice(0, 10);
      days.push(date.toLocaleDateString(undefined, { weekday: 'short' }));
      counts.push(doubts.filter((d) => (d.createdAt || '').slice(0, 10) === dayKey).length);
      ansCounts.push(answers.filter((a) => (a.createdAt || '').slice(0, 10) === dayKey).length);
    }
    return {
      labels: days,
      datasets: [
        {
          label: 'Doubts Posted',
          data: counts,
          borderColor: '#7c5cff',
          backgroundColor: 'rgba(124, 92, 255, 0.16)',
          fill: true,
          tension: 0.35,
        },
        {
          label: 'Answers Contributed',
          data: ansCounts,
          borderColor: '#22d3ee',
          backgroundColor: 'rgba(34, 211, 238, 0.1)',
          fill: true,
          tension: 0.35,
        },
      ],
    };
  }, [doubts, answers]);

  // 5. Answers Contributed & Student Participation
  const participationData = useMemo(() => {
    const contributors = users
      .filter((u) => u.id !== 'system-local-ai')
      .map((u) => ({
        name: u.name.split(' ')[0],
        answers: answers.filter((a) => a.authorId === u.id).length,
        doubts: doubts.filter((d) => d.authorId === u.id).length,
      }));
    return {
      labels: contributors.map((c) => c.name),
      datasets: [
        {
          label: 'Answers Written',
          data: contributors.map((c) => c.answers),
          backgroundColor: '#22d3ee',
          borderRadius: 6,
        },
        {
          label: 'Doubts Asked',
          data: contributors.map((c) => c.doubts),
          backgroundColor: '#7c5cff',
          borderRadius: 6,
        },
      ],
    };
  }, [users, answers, doubts]);

  return (
    <div className="grid-2" style={{ gap: 20 }}>
      <div className="card">
        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Doubts by Subject</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Distribution across active academic departments
        </p>
        <div style={{ height: 250 }}>
          <Bar data={bySubjectData} options={commonOptions} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Resolved vs Unresolved Doubts</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Current resolution ratio from LocalStorage
        </p>
        <div style={{ height: 250, display: 'flex', justifyContent: 'center' }}>
          <Doughnut
            data={resolutionData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'bottom', labels: { color: textColor } },
              },
              cutout: '64%',
            }}
          />
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Weekly Doubt & Answer Activity</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Last 7 days of questions and responses
        </p>
        <div style={{ height: 250 }}>
          <Line data={weeklyActivityData} options={commonOptions} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Most Confusing Topics</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Topics ranked by unresolved + total doubt volume
        </p>
        <div style={{ height: 250 }}>
          <Bar data={confusingTopicsData} options={commonOptions} />
        </div>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Answers Contributed & Participation</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          Individual student, mentor, and faculty engagement stored locally
        </p>
        <div style={{ height: 260 }}>
          <Bar data={participationData} options={commonOptions} />
        </div>
      </div>
    </div>
  );
}
