import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const Reports = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await axios.get('/api/activities/summary?period=90');
      setSummary(res.data);
    } catch (err) {
      setError('Failed to load reports.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  const s = summary?.summary || {};
  const monthly = summary?.monthly || [];

  // Monthly bar chart data
  const barData = {
    labels: monthly.map(m => {
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      return months[parseInt(m.month) - 1];
    }),
    datasets: [{
      label: 'Monthly CO₂ (kg)',
      data: monthly.map(m => parseFloat(m.monthly_total).toFixed(2)),
      backgroundColor: 'rgba(34, 197, 94, 0.3)',
      borderColor: '#22c55e',
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  // Doughnut data
  const doughnutData = {
    labels: ['Transport', 'Electricity', 'Food', 'Waste'],
    datasets: [{
      data: [
        parseFloat(s.transport_total || 0).toFixed(2),
        parseFloat(s.electricity_total || 0).toFixed(2),
        parseFloat(s.food_total || 0).toFixed(2),
        parseFloat(s.waste_total || 0).toFixed(2),
      ],
      backgroundColor: ['#3b82f6', '#f59e0b', '#22c55e', '#8b5cf6'],
      borderColor: '#151e18',
      borderWidth: 3,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: '#86efac', font: { size: 12 } }
      },
      tooltip: {
        backgroundColor: '#151e18',
        borderColor: '#1f2d23',
        borderWidth: 1,
        titleColor: '#86efac',
        bodyColor: '#f0fdf4',
      }
    },
    scales: {
      x: { grid: { color: 'rgba(31,45,35,0.5)' }, ticks: { color: '#6b7280' } },
      y: { grid: { color: 'rgba(31,45,35,0.5)' }, ticks: { color: '#6b7280' } }
    }
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#86efac', padding: 16, font: { size: 12 } }
      },
      tooltip: {
        backgroundColor: '#151e18',
        borderColor: '#1f2d23',
        borderWidth: 1,
        titleColor: '#86efac',
        bodyColor: '#f0fdf4',
        callbacks: { label: ctx => ` ${ctx.parsed} kg CO₂` }
      }
    }
  };

  return (
    <div className="page-content fade-in">
      <div className="container">
        <div className="page-header">
          <h1>📈 Reports & Analytics</h1>
          <p>Detailed analysis of your carbon emissions over the last 3 months</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Summary stats */}
        <div className="grid-4 mb-3">
          {[
            { icon: '💨', label: '3-Month Total', value: `${parseFloat(s.grand_total||0).toFixed(1)} kg CO₂`, color: '#22c55e' },
            { icon: '📅', label: 'Daily Average', value: `${parseFloat(s.daily_average||0).toFixed(1)} kg`, color: '#2dd4bf' },
            { icon: '📆', label: 'Days Tracked', value: s.days_tracked || '0', color: '#a3e635' },
            { icon: '🌳', label: 'Trees Needed', value: `${Math.ceil(parseFloat(s.grand_total||0) / 21)} trees`, color: '#f59e0b' },
          ].map((stat, i) => (
            <div className="card stat-card" key={i} style={{ '--accent': stat.color }}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid-2 mb-3">
          <div className="card">
            <h3 style={{ marginBottom: '4px', fontSize: '1rem', fontWeight: 600 }}>📊 Monthly Trend</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '16px' }}>
              CO₂ emissions per month
            </p>
            {monthly.length > 0 ? (
              <Bar data={barData} options={chartOptions} />
            ) : (
              <div className="no-data" style={{ padding: '40px' }}>
                <span>📊</span><p>No monthly data yet</p>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '4px', fontSize: '1rem', fontWeight: 600 }}>🥧 Emission Sources</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '16px' }}>
              Breakdown by category (3 months)
            </p>
            {parseFloat(s.grand_total||0) > 0 ? (
              <div style={{ maxWidth: '280px', margin: '0 auto' }}>
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            ) : (
              <div className="no-data" style={{ padding: '40px' }}>
                <span>📊</span><p>No data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Emission breakdown table */}
        <div className="card mb-3">
          <h3 style={{ marginBottom: '16px', fontSize: '1rem', fontWeight: 600 }}>
            📋 Category Breakdown
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="activities-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Total (3 months)</th>
                  <th>% of Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { icon: '🚗', name: 'Transport', value: parseFloat(s.transport_total||0), color: '#3b82f6' },
                  { icon: '⚡', name: 'Electricity', value: parseFloat(s.electricity_total||0), color: '#f59e0b' },
                  { icon: '🍽️', name: 'Food', value: parseFloat(s.food_total||0), color: '#22c55e' },
                  { icon: '🗑️', name: 'Waste', value: parseFloat(s.waste_total||0), color: '#8b5cf6' },
                ].map((row, i) => {
                  const total = parseFloat(s.grand_total||1);
                  const pct = ((row.value / total) * 100).toFixed(1);
                  return (
                    <tr key={i}>
                      <td>{row.icon} {row.name}</td>
                      <td style={{ fontWeight: 600 }}>{row.value.toFixed(2)} kg CO₂</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '80px', height: '6px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '100px', overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${pct}%`, height: '100%',
                              background: row.color, borderRadius: '100px'
                            }}></div>
                          </div>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`emission-badge ${parseFloat(pct) < 25 ? 'low' : parseFloat(pct) < 50 ? 'medium' : 'high'}`}>
                          {parseFloat(pct) < 25 ? '✅ Low' : parseFloat(pct) < 50 ? '⚠️ Moderate' : '🔥 High'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Report CTA */}
        <div className="ai-banner card">
          <div className="ai-banner-content">
            <div className="ai-banner-icon">📊</div>
            <div>
              <h3>Get Your AI-Generated Monthly Report</h3>
              <p>Let AI analyze these numbers and generate a detailed sustainability report with personalized recommendations</p>
            </div>
          </div>
          <a href="/ai-advisor" className="btn btn-primary">
            Generate AI Report →
          </a>
        </div>
      </div>
    </div>
  );
};

export default Reports;
