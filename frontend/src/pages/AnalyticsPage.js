import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { analyticsAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px', fontSize: 13,
      boxShadow: 'var(--shadow-md)'
    }}>
      {label && <p style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.fill || p.color || 'var(--text-secondary)' }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const RADIAN = Math.PI / 180;
const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isDark } = useTheme();

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await analyticsAPI.get();
        setAnalytics(data.analytics);
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const gridColor = isDark ? '#2e2c29' : '#e8e6e1';
  const tickColor = isDark ? '#6e6b66' : '#9c9990';

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
        <div className="loader" />
      </div>
    );
  }

  if (!analytics) return null;

  const { overview, byStatus, byPriority, recentActivity } = analytics;

  // Fill in missing days for the last 7 days chart
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().split('T')[0];
    const found = recentActivity.find(r => r._id === key);
    last7Days.push({
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      created: found?.created || 0,
      completed: found?.completed || 0
    });
  }

  const statCards = [
    { label: 'Total Tasks', value: overview.total, color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
    { label: 'Completed', value: overview.completed, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
    { label: 'In Progress', value: overview.inProgress, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
    { label: 'To Do', value: overview.todo, color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)' },
    { label: 'Overdue', value: overview.overdue, color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
    { label: 'Completion', value: `${overview.completionRate}%`, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Insights into your task performance</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div className="stat-card" key={i} style={{ borderTop: `3px solid ${s.color}` }}>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Completion progress */}
      {overview.total > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              Overall Completion Rate
            </span>
            <span style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--c-done)' }}>
              {overview.completionRate}%
            </span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${overview.completionRate}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
            <span>{overview.completed} completed</span>
            <span>{overview.pending} remaining</span>
          </div>
        </div>
      )}

      {/* Charts */}
      {overview.total > 0 ? (
        <div className="charts-grid">
          {/* Status pie */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
              Tasks by Status
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={byStatus.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={CustomPieLabel}
                  outerRadius={90}
                  dataKey="value"
                >
                  {byStatus.filter(d => d.value > 0).map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Priority pie */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
              Tasks by Priority
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={byPriority.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={CustomPieLabel}
                  outerRadius={90}
                  dataKey="value"
                >
                  {byPriority.filter(d => d.value > 0).map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}

      {/* 7-day activity bar chart */}
      <div className="card">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
          Activity — Last 7 Days
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last7Days} barSize={18} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--accent-subtle)' }} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)', paddingTop: 12 }}
            />
            <Bar dataKey="created" name="Created" fill="#6366f1" radius={[3, 3, 0, 0]} />
            <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status breakdown bar chart */}
      {overview.total > 0 && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
            Priority Distribution
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={byPriority} layout="vertical" barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis dataKey="label" type="category" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--accent-subtle)' }} />
              <Bar dataKey="value" name="Tasks" radius={[0, 4, 4, 0]}>
                {byPriority.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {overview.total === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <div className="empty-state-text">No data yet</div>
          <div className="empty-state-sub">Create some tasks to see your analytics</div>
        </div>
      )}
    </div>
  );
}
