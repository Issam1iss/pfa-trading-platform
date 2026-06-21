// src/components/editor/nodes/ConditionNode.jsx
import React from 'react';
import { Handle, Position } from 'reactflow';

export default function ConditionNode({ data, selected, id }) {
    // ✅ UTILISER DIRECTEMENT LES PROPS SANS useState
    const operator = data?.operator || '>';
    const label = data?.label || 'Condition';

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    const getOperatorLabel = (op) => {
        switch(op) {
            case '>': return 'Est supérieur à (>)';
            case '<': return 'Est inférieur à (<)';
            case 'cross_over': return 'Croise à la hausse';
            case 'cross_under': return 'Croise à la baisse';
            default: return 'Est supérieur à (>)';
        }
    };

    return (
        <div style={{
            background: selected ? '#d1fae5' : '#f0fdf4',
            padding: '15px',
            borderRadius: '8px',
            border: selected ? '2px solid #10b981' : '1px solid #a7f3d0',
            width: '220px',
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
        }}>
            {/* ✅ HANDLE GAUCHE */}
            <Handle 
                type="target" 
                position={Position.Left} 
                id="left" 
                style={{ 
                    width: '14px', 
                    height: '14px', 
                    background: '#10b981',
                    border: '2px solid #065f46',
                    top: '50%',
                    left: '-7px'
                }} 
            />
            
            {/* ✅ HANDLE DROIT */}
            <Handle 
                type="target" 
                position={Position.Right} 
                id="right" 
                style={{ 
                    width: '14px', 
                    height: '14px', 
                    background: '#10b981',
                    border: '2px solid #065f46',
                    top: '50%',
                    right: '-7px'
                }} 
            />

            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center', color: '#065f46' }}>
                ⚖️ {label}
            </div>

            <select
                value={operator}
                onChange={(e) => {
                    const newOperator = e.target.value;
                    const newLabel = getOperatorLabel(newOperator);
                    updateNodeData({ 
                        operator: newOperator,
                        label: newLabel
                    });
                }}
                style={{ 
                    width: '100%', 
                    padding: '8px', 
                    borderRadius: '6px',
                    border: '1px solid #a7f3d0',
                    backgroundColor: 'white',
                    fontWeight: '500'
                }}
            >
                <option value=">">Est supérieur à (&gt;)</option>
                <option value="<">Est inférieur à (&lt;)</option>
                <option value="cross_over">Croise à la hausse</option>
                <option value="cross_under">Croise à la baisse</option>
            </select>

            {/* ✅ HANDLE DE SORTIE */}
            <Handle 
                type="source" 
                position={Position.Bottom} 
                id="out" 
                style={{ 
                    width: '14px', 
                    height: '14px', 
                    background: '#10b981',
                    border: '2px solid #065f46',
                    bottom: '-7px'
                }} 
            />
        </div>
    );
}