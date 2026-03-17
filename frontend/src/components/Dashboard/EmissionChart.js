import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const EmissionChart = ({ trend }) => {
  const labels = trend.map(t => {
    const d = new Date(t.date);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Daily CO₂ (kg)',
        data: trend.map(t => parseFloat(t.daily_total).toFixed(2)),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.08)',
        pointBackgroundColor: '#22c55e',
        pointBorderColor: '#0a0f0d',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        fill: true,
        tension: 0.4,
        borderWidth: 2.5
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#151e18',
        borderColor: '#1f2d23',
        borderWidth: 1,
        titleColor: '#86efac',
        bodyColor: '#f0fdf4',
        padding: 12,
        callbacks: {
          label: ctx => ` ${ctx.parsed.y} kg CO₂`
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(31,45,35,0.5)', drawBorder: false },
        ticks: { color: '#6b7280', font: { size: 11 } }
      },
      y: {
        grid: { color: 'rgba(31,45,35,0.5)', drawBorder: false },
        ticks: {
          color: '#6b7280',
          font: { size: 11 },
          callback: val => `${val} kg`
        },
        beginAtZero: true
      }
    }
  };

  return (
    <div style={{ marginTop: '16px' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default EmissionChart;
