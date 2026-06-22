// src/components/editor/nodes/IndicatorNode.jsx
import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
    ChartBar, 
    LineChart, 
    TrendingUp, 
    Gauge, 
    Activity, 
    BarChart3,
    Calendar,
    Target,
    CandlestickChart
} from 'lucide-react';

export default function IndicatorNode({ data, selected, id }) {
    const [indicatorType, setIndicatorType] = useState(data?.type || 'SMA');
    const [period, setPeriod] = useState(data?.period || 14);
    const [source, setSource] = useState(data?.source || 'close');

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    // Icône selon le type d'indicateur sélectionné
    const getIndicatorIcon = () => {
        switch(indicatorType) {
            case 'SMA': return <LineChart size={14} color="#0284c7" />;
            case 'EMA': return <TrendingUp size={14} color="#7c3aed" />;
            case 'RSI': return <Gauge size={14} color="#f59e0b" />;
            case 'MACD': return <Activity size={14} color="#ef4444" />;
            case 'BB': return <BarChart3 size={14} color="#22c55e" />;
            default: return <ChartBar size={14} color="#0284c7" />;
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

            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center', color: '#0c4a6e' }}>
                <span style={{ marginRight: '8px', display: 'inline-flex', alignItems: 'center' }}>
                    <ChartBar size={16} color="#0c4a6e" />
                </span>
                {data.label || 'Indicateur'}
            </div>

            <select
                value={indicatorType}
                onChange={(e) => {
                    setIndicatorType(e.target.value);
                    updateNodeData({ type: e.target.value });
                }}
                style={{ 
                    width: '100%', 
                    marginBottom: '10px', 
                    padding: '8px', 
                    borderRadius: '6px',
                    border: '1px solid #93c5fd',
                    backgroundColor: 'white',
                    fontWeight: '500',
                    cursor: 'pointer'
                }}
            >
                <option value="SMA"> SMA (Moyenne Mobile Simple)</option>
                <option value="EMA"> EMA (Moyenne Mobile Exponentielle)</option>
                <option value="RSI"> RSI (Relative Strength Index)</option>
                <option value="MACD">MACD</option>
                <option value="BB"> Bollinger Bands</option>
            </select>

            <div style={{ marginBottom: '10px' }}>
                <label style={{ 
                    fontSize: '12px', 
                    fontWeight: '600',
                    color: '#0c4a6e',
                    display: 'block',
                    marginBottom: '4px'
                }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} color="#0c4a6e" />
                        Période:
                    </span>
                </label>
                <input
                    type="number"
                    value={period}
                    onChange={(e) => {
                        setPeriod(parseInt(e.target.value));
                        updateNodeData({ period: parseInt(e.target.value) });
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '5px', 
                        borderRadius: '4px',
                        border: '1px solid #93c5fd',
                        backgroundColor: 'white'
                    }}
                />
            </div>

            <div style={{ marginBottom: '10px' }}>
                <label style={{ 
                    fontSize: '12px', 
                    fontWeight: '600',
                    color: '#0c4a6e',
                    display: 'block',
                    marginBottom: '4px'
                }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Target size={12} color="#0c4a6e" />
                        Source prix:
                    </span>
                </label>
                <select
                    value={source}
                    onChange={(e) => {
                        setSource(e.target.value);
                        updateNodeData({ source: e.target.value });
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '5px', 
                        borderRadius: '4px',
                        border: '1px solid #93c5fd',
                        backgroundColor: 'white',
                        cursor: 'pointer'
                    }}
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