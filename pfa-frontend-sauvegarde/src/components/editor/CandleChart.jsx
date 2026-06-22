import React from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function CandleChart({ data }) {
  if (!data || data.length === 0) return <div style={{ color: '#fff', textAlign: 'center' }}>Aucune donnée disponible</div>;

  const chartData = data.map(d => ({
    ...d,
    min: Math.min(d.open, d.close),
    max: Math.max(d.open, d.close),
    color: d.close >= d.open ? '#22c55e' : '#ef4444'
  }));

  return (
    <ResponsiveContainer width="100%" height={400}>
      <ComposedChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="timestamp" hide />
        <YAxis domain={['auto', 'auto']} stroke="#94a3b8" />
        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} />
        <Bar dataKey="max" isAnimationActive={false}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Bar>
      </ComposedChart>
    </ResponsiveContainer>
  );
}