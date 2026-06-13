// src/components/editor/Toolbar.jsx
import React from 'react';

export default function Toolbar({ onRunBacktest, onShowCandles }) {
  return (
    <div style={{
      padding: '10px 20px',
      background: '#0f172a', // Midnight Black
      borderBottom: '2px solid #2563eb', // Royal Blue
      display: 'flex',
      gap: '15px',
      alignItems: 'center',
      color: 'white'
    }}>
      <h2 style={{ fontSize: '1.1rem', margin: 0, marginRight: 'auto', color: '#60a5fa' }}>Trading Dashboard</h2>
      
      <button onClick={onRunBacktest} style={btnStyle}>🚀 Lancer Backtest</button>
      <button onClick={onShowCandles} style={btnStyle}>📊 Voir Chandeliers</button>
    </div>
  );
}

const btnStyle = {
  background: 'linear-gradient(135deg, #2563eb, #1e40af)',
  color: 'white',
  border: 'none',
  padding: '8px 16px',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: '600'
};