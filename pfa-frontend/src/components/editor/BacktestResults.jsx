// src/components/editor/BacktestResults.jsx
import React, { useState, useEffect } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import CandleModal from './CandleModal';

export default function BacktestResults({ results, onClose }) {
  const [chartData, setChartData] = useState([]);
  const [isChartOpen, setIsChartOpen] = useState(false);

  useEffect(() => {
    if (results?.equityCurve?.length > 0) {
      const step = Math.max(1, Math.floor(results.equityCurve.length / 100));
      const data = [];
      for (let i = 0; i < results.equityCurve.length; i += step) {
        data.push({ index: i, equity: results.equityCurve[i] });
      }
      setChartData(data);
    }
  }, [results]);

  if (!results) return null;

  const modalStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)',
    zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px'
  };

  const panelStyle = {
    background: 'linear-gradient(145deg, #1e293b, #0f172a)',
    borderRadius: '16px', color: '#f8fafc', maxWidth: '1000px', width: '100%',
    maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
    border: '1px solid #334155'
  };

  const metricBoxStyle = {
    padding: '16px', background: 'rgba(30, 41, 59, 0.5)', borderRadius: '12px', 
    textAlign: 'center', border: '1px solid #334155'
  };

  return (
    <div style={modalStyle}>
      <div style={panelStyle}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, color: '#60a5fa' }}>📊 Résultats du Backtest</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px' }}>✕</button>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Métriques */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '24px' }}>
            <div style={metricBoxStyle}><div style={{ fontSize: '11px', color: '#94a3b8' }}>Rendement</div><div style={{ fontWeight: 'bold', color: '#22c55e' }}>{results.totalReturn?.toFixed(2)}%</div></div>
            <div style={metricBoxStyle}><div style={{ fontSize: '11px', color: '#94a3b8' }}>Drawdown</div><div style={{ fontWeight: 'bold', color: '#ef4444' }}>{results.maxDrawdown?.toFixed(2)}%</div></div>
            <div style={metricBoxStyle}><div style={{ fontSize: '11px', color: '#94a3b8' }}>Win Rate</div><div style={{ fontWeight: 'bold', color: '#60a5fa' }}>{results.winRate?.toFixed(2)}%</div></div>
            <div style={metricBoxStyle}><div style={{ fontSize: '11px', color: '#94a3b8' }}>Capital Final</div><div style={{ fontWeight: 'bold', color: '#eab308' }}>{results.finalCapital?.toFixed(2)} €</div></div>
          </div>

          {/* Graphique et Bouton Chandeliers */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ height: '250px', marginBottom: '15px' }}>
              <h4 style={{ color: '#94a3b8', marginBottom: '10px' }}>📈 Évolution du Capital</h4>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="index" hide />
                  <YAxis domain={['auto', 'auto']} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
                  <Area type="monotone" dataKey="equity" stroke="#2563eb" fill="#2563eb" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            {/* Bouton avec marginTop pour le décaler vers le bas */}
            <button 
              onClick={() => setIsChartOpen(true)}
              className="btn-royal-gradient"
              style={{ 
                width: '100%', 
                padding: '12px',
                marginTop: '20px',  // ← AJOUTÉ : décale le bouton vers le bas
                background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              📈 Voir graphique Chandeliers détaillé
            </button>
          </div>

          {/* Tableau des trades */}
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ color: '#94a3b8', marginBottom: '10px' }}>📋 Détail des Trades</h4>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
              <thead>
                <tr style={{ color: '#94a3b8', fontSize: '12px' }}>
                  <th style={{ textAlign: 'left' }}>Entrée</th>
                  <th style={{ textAlign: 'left' }}>Sortie</th>
                  <th style={{ textAlign: 'right' }}>Prix Entrée</th>
                  <th style={{ textAlign: 'right' }}>PnL (€)</th>
                </tr>
              </thead>
              <tbody>
                {results.trades?.map((t, idx) => (
                  <tr key={idx} style={{ background: 'rgba(30, 41, 59, 0.3)' }}>
                    <td style={{ padding: '10px', borderRadius: '6px 0 0 6px' }}>{t.entryTimestamp?.split(' ')[0]}</td>
                    <td style={{ padding: '10px' }}>{t.exitTimestamp?.split(' ')[0]}</td>
                    <td style={{ textAlign: 'right', padding: '10px' }}>{t.entryPrice?.toFixed(5)}</td>
                    <td style={{ textAlign: 'right', padding: '10px', borderRadius: '0 6px 6px 0', color: t.pnL >= 0 ? '#22c55e' : '#ef4444' }}>
                      {t.pnL?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
<button 
    onClick={() => {
        console.log("=== DONNÉES BOUGIES ===");
        console.log("results.candles:", results.candles);
        console.log("Nombre de bougies:", results.candles?.length);
        if (results.candles && results.candles.length > 0) {
            console.log("Première bougie:", results.candles[0]);
        }
        setIsChartOpen(true);
    }}
    // ... reste du style
></button>
      {/* Fenêtre des Chandeliers */}
      <CandleModal 
        isOpen={isChartOpen} 
        onClose={() => setIsChartOpen(false)} 
        candleData={results.candles || []} 
        trades={results.trades || []}
      />
    </div>
  );
}