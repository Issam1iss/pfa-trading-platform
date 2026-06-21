// src/components/editor/nodes/ExitConditionNode.jsx
import React from 'react';
import { Handle, Position } from 'reactflow';

export default function ExitConditionNode({ data, selected, id }) {
    // ✅ UTILISER DIRECTEMENT LES PROPS
    const exitType = data?.exitType || 'both';
    const stopLossPct = data?.stopLossPct || 2;
    const takeProfitPct = data?.takeProfitPct || 5;
    const trailingDistance = data?.trailingDistance || 1;
    const label = data?.label || 'Condition de Sortie';

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    return (
        <div style={{
            background: selected ? '#fef3c7' : '#fffbeb',
            padding: '15px',
            borderRadius: '8px',
            border: selected ? '2px solid #f59e0b' : '1px solid #fcd34d',
            width: '220px',
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
        }}>
            <Handle type="target" position={Position.Top} id="in" />
            
            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>
                🚪 {label}
            </div>

            <select
                value={exitType}
                onChange={(e) => {
                    const newExitType = e.target.value;
                    let newLabel = 'Condition de Sortie';
                    switch(newExitType) {
                        case 'stop_loss': newLabel = 'Stop Loss uniquement'; break;
                        case 'take_profit': newLabel = 'Take Profit uniquement'; break;
                        case 'both': newLabel = 'Stop Loss + Take Profit'; break;
                        case 'trailing_stop': newLabel = 'Trailing Stop'; break;
                        default: newLabel = 'Condition de Sortie';
                    }
                    updateNodeData({ 
                        exitType: newExitType,
                        label: newLabel
                    });
                }}
                style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '6px' }}
            >
                <option value="stop_loss">Stop Loss uniquement</option>
                <option value="take_profit">Take Profit uniquement</option>
                <option value="both">Stop Loss + Take Profit</option>
                <option value="trailing_stop">Trailing Stop</option>
            </select>

            {(exitType === 'stop_loss' || exitType === 'both') && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '12px', color: '#ef4444', display: 'block', marginBottom: '4px' }}>Stop Loss (%)</label>
                    <input
                        type="text"
                        value={stopLossPct}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === '' || /^\d*\.?\d*$/.test(val)) {
                                updateNodeData({ stopLossPct: val === '' ? 0 : parseFloat(val) });
                            }
                        }}
                        style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        placeholder="2"
                    />
                </div>
            )}

            {(exitType === 'take_profit' || exitType === 'both') && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '12px', color: '#22c55e', display: 'block', marginBottom: '4px' }}>Take Profit (%)</label>
                    <input
                        type="text"
                        value={takeProfitPct}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === '' || /^\d*\.?\d*$/.test(val)) {
                                updateNodeData({ takeProfitPct: val === '' ? 0 : parseFloat(val) });
                            }
                        }}
                        style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        placeholder="5"
                    />
                </div>
            )}

            {exitType === 'trailing_stop' && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '12px', color: '#8b5cf6', display: 'block', marginBottom: '4px' }}>Distance Trailing (%)</label>
                    <input
                        type="text"
                        value={trailingDistance}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === '' || /^\d*\.?\d*$/.test(val)) {
                                updateNodeData({ 
                                    trailingDistance: val === '' ? 0 : parseFloat(val),
                                    trailingStop: true 
                                });
                            }
                        }}
                        style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        placeholder="1"
                    />
                </div>
            )}

            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}