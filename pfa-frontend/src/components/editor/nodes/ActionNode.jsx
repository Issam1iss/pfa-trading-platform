// src/components/editor/nodes/ActionNode.jsx
import React, { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { Zap, ArrowUp, ArrowDown, Lock } from 'lucide-react';

export default function ActionNode({ data, selected, id }) {
  const [action, setAction] = useState(data?.action || "BUY");

  useEffect(() => {
    if (data) {
      data.action = action;
      data.label = action === "BUY" ? "Achat" : "Vente";
    }
  }, [action, data]);

  const getActionIcon = () => {
    switch(action) {
      case "BUY": return <ArrowUp size={14} color="#10b981" />;
      case "SELL": return <ArrowDown size={14} color="#ef4444" />;
      case "CLOSE": return <Lock size={14} color="#6b7280" />;
      default: return <Zap size={14} color="#f59e0b" />;
    }
  };

  return (
    <div style={{
      background: selected ? '#fef3c7' : '#fffbeb',
      padding: '15px',
      borderRadius: '8px',
      border: selected ? '2px solid #f59e0b' : '1px solid #fcd34d',
      width: '180px',
      boxShadow: selected ? '0 4px 12px rgba(245,158,11,0.3)' : '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <Handle 
        type="target" 
        position={Position.Top} 
        id="in" 
        style={{ width: '12px', height: '12px', background: '#f59e0b' }} 
      />
      
      <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center', color: '#92400e' }}>
        <span style={{ marginRight: '8px', display: 'inline-flex', alignItems: 'center' }}>
          {getActionIcon()}
        </span>
        {data?.label || (action === "BUY" ? "Achat" : "Vente")}
      </div>
      
        <select 
        value={action}
        onChange={(e) => setAction(e.target.value)}
        style={{ 
            width: '100%', 
            padding: '8px', 
            borderRadius: '6px', 
            border: '1px solid #fcd34d',
            backgroundColor: 'white',
            fontWeight: 'bold',
            cursor: 'pointer'
        }}
        >
        <option value="BUY" style={{ color: '#10b981' }}>
            <ArrowUp size={12} /> ACHAT (BUY)
        </option>
        <option value="SELL" style={{ color: '#ef4444' }}>
            <ArrowDown size={12} /> VENTE (SELL)
        </option>
        <option value="CLOSE" style={{ color: '#6b7280' }}>
            <Lock size={12} /> FERMER POSITION
        </option>
        </select>
      
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="out" 
        style={{ width: '12px', height: '12px', background: '#f59e0b' }} 
      />
    </div>
  );
}