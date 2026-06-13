import React from 'react';
import { Handle, Position } from 'reactflow';

export default function IndicatorNode({ data, selected }) {
  return (
    <div style={{
      // Fond dégradé Midnight Black
      background: 'linear-gradient(145deg, #1e293b, #0f172a)',
      padding: '16px',
      borderRadius: '12px',
      // Bordure bleue royale si sélectionné, sinon gris métallique
      border: selected ? '2px solid #2563eb' : '1px solid #334155',
      width: '200px',
      // Ombre portée pour donner du relief
      boxShadow: selected ? '0 0 15px rgba(37, 99, 235, 0.4)' : '0 10px 15px rgba(0,0,0,0.3)',
      transition: 'all 0.3s ease',
      color: '#f8fafc'
    }}>
      
      <div style={{ fontWeight: 'bold', marginBottom: '12px', textAlign: 'center', color: '#60a5fa' }}>
        📊 Indicateur
      </div>
      
      <select 
        defaultValue={data?.type || "SMA"} 
        style={{ 
          width: '100%', 
          marginBottom: '10px', 
          padding: '8px', 
          borderRadius: '6px', 
          background: '#0f172a',
          color: 'white',
          border: '1px solid #334155',
          cursor: 'pointer'
        }}
      >
        <option value="SMA">SMA (Moyenne Mobile)</option>
        <option value="RSI">RSI</option>
      </select>
      
      <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Période :</div>
      <input 
        type="number" 
        defaultValue={data?.period || 20} 
        style={{ 
          width: '100%', 
          padding: '8px', 
          borderRadius: '6px', 
          background: '#0f172a',
          color: 'white',
          border: '1px solid #334155'
        }} 
      />

      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="out" 
        style={{ width: '12px', height: '12px', background: '#2563eb', border: '2px solid white' }} 
      />
    </div>
  );
}