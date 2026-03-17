import React, { useState } from 'react';
import axios from 'axios';

const transportIcons = {
  car: '🚗', bus: '🚌', train: '🚆', bike: '🚲',
  walk: '🚶', flight: '✈️', motorcycle: '🏍️'
};

const dietIcons = {
  meat_heavy: '🥩', meat_medium: '🍖',
  vegetarian: '🥗', vegan: '🌱'
};

const RecentActivities = ({ activities, onRefresh }) => {
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this activity?')) return;
    setDeleting(id);
    try {
      await axios.delete(`/api/activities/${id}`);
      onRefresh();
    } catch (err) {
      alert('Failed to delete activity.');
    } finally {
      setDeleting(null);
    }
  };

  if (!activities || activities.length === 0) {
    return (
      <div className="no-data" style={{ padding: '32px' }}>
        <span>📝</span>
        <p>No activities logged yet. <a href="/tracker">Start tracking!</a></p>
      </div>
    );
  }

  return (
    <div className="activities-table-wrap">
      <table className="activities-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Transport</th>
            <th>Electricity</th>
            <th>Diet</th>
            <th>Total CO₂</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {activities.map(a => (
            <tr key={a.id}>
              <td className="date-cell">
                {new Date(a.date).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </td>
              <td>
                {transportIcons[a.transport_mode] || '🚗'} {a.transport_mode} · {a.transport_distance} km
              </td>
              <td>{a.electricity_kwh} kWh</td>
              <td>
                {dietIcons[a.diet_type] || '🍽️'} {a.diet_type?.replace(/_/g, ' ')}
              </td>
              <td>
                <span className={`emission-badge ${
                  parseFloat(a.total_emission) < 5 ? 'low' :
                  parseFloat(a.total_emission) < 10 ? 'medium' : 'high'
                }`}>
                  {parseFloat(a.total_emission || 0).toFixed(2)} kg
                </span>
              </td>
              <td>
                <button
                  className="btn btn-danger"
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => handleDelete(a.id)}
                  disabled={deleting === a.id}
                >
                  {deleting === a.id ? '...' : '🗑️'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentActivities;
