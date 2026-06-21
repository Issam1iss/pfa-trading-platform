// src/components/editor/nodes/IndicatorNode.jsx
import React from 'react';
import { Handle, Position } from 'reactflow';

export default function IndicatorNode({ data, selected, id }) {
    // ✅ UTILISER DIRECTEMENT LES PROPS
    const indicatorType = data?.type || 'SMA';
    const period = data?.period || 14;
    const source = data?.source || 'close';
    const label = data?.label || 'Indicateur';

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    return (
        <div style={{
            background: selected ? '#e0f2fe' : 'white',
            padding: '15px',
            borderRadius: '8px',
            border: selected ? '2px solid #0284c7' : '1px solid #cbd5e0',
            width: '240px',
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
        }}>
            <Handle type="target" position={Position.Top} id="in" />

            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>
                📊 {label}
            </div>

            <select
                value={indicatorType}
                onChange={(e) => {
                    const newType = e.target.value;
                    let newLabel = newType;
                    switch(newType) {
                        case 'SMA': newLabel = 'SMA (Moyenne Mobile Simple)'; break;
                        case 'EMA': newLabel = 'EMA (Moyenne Mobile Exponentielle)'; break;
                        case 'RSI': newLabel = 'RSI (Relative Strength Index)'; break;
                        case 'MACD': newLabel = 'MACD'; break;
                        case 'BB': newLabel = 'Bollinger Bands'; break;
                        default: newLabel = newType;
                    }
                    updateNodeData({ 
                        type: newType,
                        label: newLabel
                    });
                }}
                style={{ width: '100%', marginBottom: '10px', padding: '8px', borderRadius: '6px' }}
            >
                <option value="SMA">SMA (Moyenne Mobile Simple)</option>
                <option value="EMA">EMA (Moyenne Mobile Exponentielle)</option>
                <option value="RSI">RSI (Relative Strength Index)</option>
                <option value="MACD">MACD</option>
                <option value="BB">Bollinger Bands</option>
            </select>

            <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '12px' }}>📅 Période:</label>
                <input
                    type="text"
                    value={period}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^\d+$/.test(val)) {
                            updateNodeData({ period: val === '' ? 0 : parseInt(val) });
                        }
                    }}
                    style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                    placeholder="14"
                />
            </div>

            <div style={{ marginBottom: '10px' }}>
                <label style={{ fontSize: '12px' }}>🎯 Source prix:</label>
                <select
                    value={source}
                    onChange={(e) => {
                        updateNodeData({ source: e.target.value });
                    }}
                    style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                >
                    <option value="close">Prix de clôture</option>
                    <option value="open">Prix d'ouverture</option>
                    <option value="high">Plus haut</option>
                    <option value="low">Plus bas</option>
                    <option value="hl2">(High+Low)/2</option>
                    <option value="hlc3">(High+Low+Close)/3</option>
                </select>
            </div>

            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}