import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import EmissionChart from './EmissionChart';
import StatsCards from './StatsCards';
import RecentActivities from './RecentActivities';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summaryRes, activitiesRes] = await Promise.all([
        axios.get(`/api/activities/summary?period=${period}`),
        axios.get('/api/activities?limit=5')
      ]);
      setSummary(summaryRes.data);
      setActivities(activitiesRes.data.activities);
    } catch (err) {
      setError('Failed to load dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content fade-in">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>{getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
            <p>Here's your environmental impact summary</p>
          </div>
          <div className="period-selector">
            {['7', '30', '90'].map(p => (
              <button
                key={p}
                className={`period-btn ${period === p ? 'active' : ''}`}
                onClick={() => setPeriod(p)}
              >
                {p === '7' ? '7 Days' : p === '30' ? '30 Days' : '3 Months'}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Stats Cards */}
        {summary && <StatsCards summary={summary} period={period} />}

        {/* Charts */}
        <div className="dashboard-charts">
          <div className="chart-main card">
            <h3>📈 Emission Trend</h3>
            <p className="chart-subtitle">Daily CO₂ emissions over the selected period</p>
            {summary?.trend?.length > 0 ? (
              <EmissionChart trend={summary.trend} />
            ) : (
              <div className="no-data">
                <span>📊</span>
                <p>No data yet. Start tracking your activities!</p>
              </div>
            )}
          </div>

          <div className="chart-side card">
            <h3>🥧 Emission Sources</h3>
            <p className="chart-subtitle">Breakdown by category</p>
            {summary?.summary && parseFloat(summary.summary.grand_total) > 0 ? (
              <BreakdownList summary={summary.summary} />
            ) : (
              <div className="no-data">
                <span>📊</span>
                <p>Log activities to see breakdown</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="card mt-3">
          <div className="section-header">
            <h3>🕐 Recent Activities</h3>
            <a href="/tracker" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              + Log Activity
            </a>
          </div>
          <RecentActivities activities={activities} onRefresh={fetchData} />
        </div>

        {/* AI Prompt Banner */}
        <div className="ai-banner card mt-3">
          <div className="ai-banner-content">
            <div className="ai-banner-icon">🤖</div>
            <div>
              <h3>Get AI-Powered Insights</h3>
              <p>Let our AI analyze your data and generate personalized sustainability recommendations</p>
            </div>
          </div>
          <a href="/ai-advisor" className="btn btn-primary">
            Talk to AI Advisor →
          </a>
        </div>
      </div>
    </div>
  );
};

// Inline breakdown component
const BreakdownList = ({ summary }) => {
  const total = parseFloat(summary.grand_total) || 1;
  const items = [
    { label: 'Transport', value: parseFloat(summary.transport_total || 0), icon: '🚗', color: '#3b82f6' },
    { label: 'Electricity', value: parseFloat(summary.electricity_total || 0), icon: '⚡', color: '#f59e0b' },
    { label: 'Food', value: parseFloat(summary.food_total || 0), icon: '🍽️', color: '#22c55e' },
    { label: 'Waste', value: parseFloat(summary.waste_total || 0), icon: '🗑️', color: '#8b5cf6' },
  ];

  return (
    <div className="breakdown-list">
      {items.map(item => (
        <div className="breakdown-item" key={item.label}>
          <div className="breakdown-label">
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </div>
          <div className="breakdown-bar-wrap">
            <div
              className="breakdown-bar"
              style={{
                width: `${Math.min((item.value / total) * 100, 100)}%`,
                background: item.color
              }}
            ></div>
          </div>
          <span className="breakdown-value">{item.value.toFixed(1)} kg</span>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
