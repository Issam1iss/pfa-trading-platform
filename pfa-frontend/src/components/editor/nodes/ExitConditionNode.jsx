// src/components/editor/nodes/ExitConditionNode.jsx
import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
    DoorOpen, 
    ShieldAlert, 
    ShieldCheck, 
    Shield, 
    MoveRight,
    TrendingDown,
    TrendingUp,
    Gauge
} from 'lucide-react';

export default function ExitConditionNode({ data, selected, id }) {
    const [exitType, setExitType] = useState(data?.exitType || 'both');
    const [stopLossPct, setStopLossPct] = useState(data?.stopLossPct || 2);
    const [takeProfitPct, setTakeProfitPct] = useState(data?.takeProfitPct || 5);
    const [trailingStop, setTrailingStop] = useState(data?.trailingStop || false);
    const [trailingDistance, setTrailingDistance] = useState(data?.trailingDistance || 1);

    const updateNodeData = (updates) => {
        if (data.onUpdate) {
            data.onUpdate(id, { ...data, ...updates });
        }
    };

    // Icône selon le type de sortie sélectionné
    const getExitIcon = () => {
        switch(exitType) {
            case 'stop_loss': return <ShieldAlert size={14} color="#ef4444" />;
            case 'take_profit': return <ShieldCheck size={14} color="#22c55e" />;
            case 'both': return <Shield size={14} color="#f59e0b" />;
            case 'trailing_stop': return <Gauge size={14} color="#8b5cf6" />;
            default: return <DoorOpen size={14} color="#f59e0b" />;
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
            
            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center', color: '#92400e' }}>
                <span style={{ marginRight: '8px', display: 'inline-flex', alignItems: 'center' }}>
                    <DoorOpen size={16} color="#92400e" />
                </span>
                {data.label || 'Condition de Sortie'}
            </div>

            <select
                value={exitType}
                onChange={(e) => {
                    setExitType(e.target.value);
                    updateNodeData({ exitType: e.target.value });
                }}
                style={{ 
                    width: '100%', 
                    padding: '8px', 
                    marginBottom: '10px', 
                    borderRadius: '6px',
                    border: '1px solid #fcd34d',
                    backgroundColor: 'white',
                    fontWeight: '500',
                    cursor: 'pointer'
                }}
            >
                <option value="stop_loss">Stop Loss uniquement</option>
                <option value="take_profit">Take Profit uniquement</option>
                <option value="both">Stop Loss + Take Profit</option>
                <option value="trailing_stop">Trailing Stop</option>
            </select>

            {(exitType === 'stop_loss' || exitType === 'both') && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ 
                        fontSize: '12px', 
                        color: '#ef4444', 
                        display: 'block', 
                        marginBottom: '4px',
                        fontWeight: '600'
                    }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingDown size={12} color="#ef4444" />
                            Stop Loss (%)
                        </span>
                    </label>
                    <input
                        type="number"
                        step="0.5"
                        value={stopLossPct}
                        onChange={(e) => {
                            setStopLossPct(parseFloat(e.target.value));
                            updateNodeData({ stopLossPct: parseFloat(e.target.value) });
                        }}
                        style={{ 
                            width: '100%', 
                            padding: '5px', 
                            borderRadius: '4px',
                            border: '1px solid #fca5a5',
                            backgroundColor: 'white'
                        }}
                    />
                </div>
            )}

            {(exitType === 'take_profit' || exitType === 'both') && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ 
                        fontSize: '12px', 
                        color: '#22c55e', 
                        display: 'block', 
                        marginBottom: '4px',
                        fontWeight: '600'
                    }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <TrendingUp size={12} color="#22c55e" />
                            Take Profit (%)
                        </span>
                    </label>
                    <input
                        type="number"
                        step="0.5"
                        value={takeProfitPct}
                        onChange={(e) => {
                            setTakeProfitPct(parseFloat(e.target.value));
                            updateNodeData({ takeProfitPct: parseFloat(e.target.value) });
                        }}
                        style={{ 
                            width: '100%', 
                            padding: '5px', 
                            borderRadius: '4px',
                            border: '1px solid #86efac',
                            backgroundColor: 'white'
                        }}
                    />
                </div>
            )}

            {exitType === 'trailing_stop' && (
                <div style={{ marginBottom: '10px' }}>
                    <label style={{ 
                        fontSize: '12px', 
                        color: '#8b5cf6', 
                        display: 'block', 
                        marginBottom: '4px',
                        fontWeight: '600'
                    }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <MoveRight size={12} color="#8b5cf6" />
                            Distance Trailing (%)
                        </span>
                    </label>
                    <input
                        type="number"
                        step="0.1"
                        value={trailingDistance}
                        onChange={(e) => {
                            setTrailingDistance(parseFloat(e.target.value));
                            updateNodeData({ trailingDistance: parseFloat(e.target.value), trailingStop: true });
                        }}
                        style={{ 
                            width: '100%', 
                            padding: '5px', 
                            borderRadius: '4px',
                            border: '1px solid #c4b5fd',
                            backgroundColor: 'white'
                        }}
                    />
                </div>
            )}

            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}