// src/components/editor/nodes/ActionNode.jsx
import React from 'react';
import { Handle, Position } from 'reactflow';

export default function ActionNode({ data, selected, id }) {
    // ✅ UTILISER DIRECTEMENT LES PROPS SANS useState
    const actionType = data?.action || 'BUY';

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    const getActionLabel = (action) => {
        switch(action) {
            case 'BUY': return 'Achat';
            case 'SELL': return 'Vente';
            case 'CLOSE': return 'Fermer';
            default: return 'Action';
        }
    };

    const getActionColor = (action) => {
        switch(action) {
            case 'BUY': return '#10b981';
            case 'SELL': return '#ef4444';
            case 'CLOSE': return '#6b7280';
            default: return '#f59e0b';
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
                ⚡ {data?.label || getActionLabel(actionType)}
            </div>
            
            <select 
                value={actionType}
                onChange={(e) => {
                    const newAction = e.target.value;
                    updateNodeData({ 
                        action: newAction,
                        label: getActionLabel(newAction)
                    });
                }}
                style={{ 
                    width: '100%', 
                    padding: '8px', 
                    borderRadius: '6px', 
                    border: '1px solid #fcd34d',
                    backgroundColor: 'white',
                    fontWeight: 'bold',
                    color: getActionColor(actionType)
                }}
            >
                <option value="BUY" style={{ color: '#10b981' }}>📈 ACHAT (BUY)</option>
                <option value="SELL" style={{ color: '#ef4444' }}>📉 VENTE (SELL)</option>
                <option value="CLOSE" style={{ color: '#6b7280' }}>🔒 FERMER POSITION</option>
            </select>
            
            <div style={{ fontSize: '11px', color: '#92400e', marginTop: '8px', textAlign: 'center' }}>
                Action de trading
            </div>
            
            <Handle 
                type="source" 
                position={Position.Bottom} 
                id="out" 
                style={{ width: '12px', height: '12px', background: '#f59e0b' }} 
            />
        </div>
    );
}