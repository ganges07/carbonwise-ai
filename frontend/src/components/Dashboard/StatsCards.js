import React from 'react';

const StatsCards = ({ summary, period }) => {
  const s = summary?.summary || {};
  const category = summary?.category || {};
  const comparison = summary?.comparison || {};

  const stats = [
    {
      icon: '💨',
      label: 'Total CO₂',
      value: `${parseFloat(s.grand_total || 0).toFixed(1)} kg`,
      sub: `Over last ${period} days`,
      color: '#22c55e'
    },
    {
      icon: '📅',
      label: 'Daily Average',
      value: `${parseFloat(s.daily_average || 0).toFixed(1)} kg`,
      sub: `${category.emoji || ''} ${category.label || 'N/A'}`,
      color: category.color || '#22c55e'
    },
    {
      icon: '🌏',
      label: 'vs India Average',
      value: `${comparison.vs_india > 0 ? '+' : ''}${comparison.vs_india || 0}%`,
      sub: `India avg: ${comparison.india_average} kg/day`,
      color: parseFloat(comparison.vs_india) > 0 ? '#ef4444' : '#22c55e'
    },
    {
      icon: '📆',
      label: 'Days Tracked',
      value: s.days_tracked || '0',
      sub: `Keep logging daily!`,
      color: '#2dd4bf'
    }
  ];

  return (
    <div className="grid-4" style={{ marginBottom: '24px' }}>
      {stats.map((stat, i) => (
        <div className="card stat-card" key={i} style={{ '--accent': stat.color }}>
          <div className="stat-icon">{stat.icon}</div>
          <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
          <div className="stat-label">{stat.label}</div>
          <div className="stat-sub">{stat.sub}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
