import React, { useState } from 'react';
import axios from 'axios';
import './Tracker.css';

const ActivityTracker = () => {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    date: today,
    transport_mode: 'car',
    transport_distance: '',
    electricity_kwh: '',
    diet_type: 'meat_medium',
    food_waste_kg: '',
    waste_kg: '',
    recycled: false
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await axios.post('/api/activities', form);
      setResult(res.data);
      // Scroll to result
      setTimeout(() => {
        document.getElementById('tracker-result')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log activity.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      date: today,
      transport_mode: 'car',
      transport_distance: '',
      electricity_kwh: '',
      diet_type: 'meat_medium',
      food_waste_kg: '',
      waste_kg: '',
      recycled: false
    });
    setResult(null);
  };

  return (
    <div className="page-content fade-in">
      <div className="container">
        <div className="page-header">
          <h1>📝 Track Your Activity</h1>
          <p>Log your daily activities to calculate your carbon footprint</p>
        </div>

        <div className="tracker-layout">
          {/* Form */}
          <form className="tracker-form card" onSubmit={handleSubmit}>
            {error && <div className="alert alert-error">{error}</div>}

            {/* Date */}
            <div className="form-group">
              <label>📅 Date</label>
              <input
                type="date"
                name="date"
                className="form-control"
                value={form.date}
                onChange={handleChange}
                max={today}
                required
              />
            </div>

            {/* Transport Section */}
            <div className="tracker-section">
              <h3>🚗 Transportation</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Mode of Transport</label>
                  <select name="transport_mode" className="form-control" value={form.transport_mode} onChange={handleChange}>
                    <option value="car">🚗 Car (Petrol/Diesel)</option>
                    <option value="motorcycle">🏍️ Motorcycle</option>
                    <option value="bus">🚌 Bus</option>
                    <option value="train">🚆 Train / Metro</option>
                    <option value="bike">🚲 Bicycle</option>
                    <option value="walk">🚶 Walking</option>
                    <option value="flight">✈️ Flight</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Distance (km)</label>
                  <input
                    type="number"
                    name="transport_distance"
                    className="form-control"
                    placeholder="e.g. 20"
                    value={form.transport_distance}
                    onChange={handleChange}
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>
            </div>

            {/* Electricity Section */}
            <div className="tracker-section">
              <h3>⚡ Electricity</h3>
              <div className="form-group">
                <label>Electricity Consumed (kWh)</label>
                <input
                  type="number"
                  name="electricity_kwh"
                  className="form-control"
                  placeholder="e.g. 5 (average Indian home uses ~4-5 kWh/day)"
                  value={form.electricity_kwh}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                />
              </div>
            </div>

            {/* Food Section */}
            <div className="tracker-section">
              <h3>🍽️ Food & Diet</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Diet Type</label>
                  <select name="diet_type" className="form-control" value={form.diet_type} onChange={handleChange}>
                    <option value="vegan">🌱 Vegan</option>
                    <option value="vegetarian">🥗 Vegetarian</option>
                    <option value="meat_medium">🍖 Meat (occasional)</option>
                    <option value="meat_heavy">🥩 Meat (daily/heavy)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Food Wasted (kg)</label>
                  <input
                    type="number"
                    name="food_waste_kg"
                    className="form-control"
                    placeholder="e.g. 0.5"
                    value={form.food_waste_kg}
                    onChange={handleChange}
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>
            </div>

            {/* Waste Section */}
            <div className="tracker-section">
              <h3>🗑️ Waste Generation</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label>Waste Produced (kg)</label>
                  <input
                    type="number"
                    name="waste_kg"
                    className="form-control"
                    placeholder="e.g. 1"
                    value={form.waste_kg}
                    onChange={handleChange}
                    min="0"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label>Waste Management</label>
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      name="recycled"
                      checked={form.recycled}
                      onChange={handleChange}
                    />
                    <span className="toggle"></span>
                    <span>{form.recycled ? '♻️ Recycled/Composted' : '🗑️ Sent to landfill'}</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="tracker-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="btn-spinner"></span> Calculating...</> : '🌱 Calculate & Log'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                Reset
              </button>
            </div>
          </form>

          {/* Emission Tips sidebar */}
          <div className="tracker-sidebar">
            <div className="card tips-card">
              <h3>💡 Did You Know?</h3>
              <div className="tips-list">
                <div className="tip">
                  <span>🚗</span>
                  <p>An average car emits 0.21 kg CO₂ per km driven</p>
                </div>
                <div className="tip">
                  <span>🥩</span>
                  <p>A heavy meat diet produces 3x more CO₂ than a vegan diet</p>
                </div>
                <div className="tip">
                  <span>⚡</span>
                  <p>India's electricity grid emits 0.82 kg CO₂ per kWh</p>
                </div>
                <div className="tip">
                  <span>♻️</span>
                  <p>Recycling reduces waste emission by up to 80%</p>
                </div>
                <div className="tip">
                  <span>🚆</span>
                  <p>Train travel emits 5x less CO₂ than flying the same route</p>
                </div>
              </div>
            </div>

            <div className="card tips-card mt-2">
              <h3>🎯 Sustainable Targets</h3>
              <div className="target-item">
                <span>🌏 Global target</span>
                <strong>2,000 kg/year</strong>
              </div>
              <div className="target-item">
                <span>🇮🇳 India average</span>
                <strong>~2,000 kg/year</strong>
              </div>
              <div className="target-item">
                <span>🌐 World average</span>
                <strong>~4,800 kg/year</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div id="tracker-result" className="result-card card fade-in">
            <div className="result-header">
              <div>
                <h2>✅ Activity Logged!</h2>
                <p>Here's your carbon footprint breakdown</p>
              </div>
              <div className="result-total">
                <span className="result-total-value" style={{ color: result.category?.color }}>
                  {result.emissions.total_emission} kg CO₂
                </span>
                <span className={`badge badge-${
                  result.category?.label === 'Low' ? 'green' :
                  result.category?.label === 'Moderate' ? 'yellow' : 'red'
                }`}>
                  {result.category?.emoji} {result.category?.label}
                </span>
              </div>
            </div>

            <div className="result-breakdown grid-4">
              {[
                { icon: '🚗', label: 'Transport', value: result.emissions.transport_emission },
                { icon: '⚡', label: 'Electricity', value: result.emissions.electricity_emission },
                { icon: '🍽️', label: 'Food', value: result.emissions.food_emission },
                { icon: '🗑️', label: 'Waste', value: result.emissions.waste_emission },
              ].map((item, i) => (
                <div className="breakdown-stat" key={i}>
                  <span className="bs-icon">{item.icon}</span>
                  <span className="bs-value">{item.value} kg</span>
                  <span className="bs-label">{item.label}</span>
                </div>
              ))}
            </div>

            <div className="result-comparison">
              <div className="compare-item">
                <span>🇮🇳 vs India avg:</span>
                <strong style={{ color: parseFloat(result.comparison.vs_india) > 0 ? '#ef4444' : '#22c55e' }}>
                  {parseFloat(result.comparison.vs_india) > 0 ? '+' : ''}{result.comparison.vs_india}%
                </strong>
              </div>
              <div className="compare-item">
                <span>🌐 vs Global avg:</span>
                <strong style={{ color: parseFloat(result.comparison.vs_global) > 0 ? '#ef4444' : '#22c55e' }}>
                  {parseFloat(result.comparison.vs_global) > 0 ? '+' : ''}{result.comparison.vs_global}%
                </strong>
              </div>
            </div>

            <a href="/ai-advisor" className="btn btn-primary" style={{ marginTop: '16px' }}>
              🤖 Get AI Recommendations →
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityTracker;
