// src/components/editor/nodes/IndicatorNode.jsx
import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';

export default function IndicatorNode({ data, selected, id }) {
    const [indicatorType, setIndicatorType] = useState(data?.type || 'SMA');
    const [period, setPeriod] = useState(data?.period || 14);
    const [source, setSource] = useState(data?.source || 'close');
    const [smaType, setSmaType] = useState(data?.smaType || 'simple');
    const [rsiLevels, setRsiLevels] = useState(data?.rsiLevels || { overbought: 70, oversold: 30 });
    const [maColor, setMaColor] = useState(data?.maColor || '#f59e0b');
    const [maWidth, setMaWidth] = useState(data?.maWidth || 2);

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
            width: '260px',
            boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
        }}>
            <Handle type="target" position={Position.Top} id="in" />

            <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center' }}>
                📊 {data.label || 'Indicateur'}
            </div>

            <select
                value={indicatorType}
                onChange={(e) => {
                    setIndicatorType(e.target.value);
                    updateNodeData({ type: e.target.value });
                }}
                style={{ width: '100%', marginBottom: '10px', padding: '8px', borderRadius: '6px' }}
            >
                <option value="SMA">SMA (Moyenne Mobile Simple)</option>
                <option value="EMA">EMA (Moyenne Mobile Exponentielle)</option>
                <option value="RSI">RSI (Relative Strength Index)</option>
                <option value="MACD">MACD</option>
                <option value="BB">Bollinger Bands</option>
            </select>

            {(indicatorType === 'SMA' || indicatorType === 'EMA') && (
                <>
                    <div style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px' }}>📅 Période:</label>
                        <input
                            type="number"
                            value={period}
                            onChange={(e) => {
                                setPeriod(parseInt(e.target.value));
                                updateNodeData({ period: parseInt(e.target.value) });
                            }}
                            style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px' }}>🎯 Source prix:</label>
                        <select
                            value={source}
                            onChange={(e) => {
                                setSource(e.target.value);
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
                    <div style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px' }}>🎨 Couleur MA:</label>
                        <input
                            type="color"
                            value={maColor}
                            onChange={(e) => {
                                setMaColor(e.target.value);
                                updateNodeData({ maColor: e.target.value });
                            }}
                            style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        />
                    </div>
                    <div>
                        <label style={{ fontSize: '12px' }}>📏 Épaisseur:</label>
                        <input
                            type="range"
                            min="1"
                            max="5"
                            value={maWidth}
                            onChange={(e) => {
                                setMaWidth(parseInt(e.target.value));
                                updateNodeData({ maWidth: parseInt(e.target.value) });
                            }}
                            style={{ width: '100%' }}
                        />
                    </div>
                </>
            )}

            {indicatorType === 'RSI' && (
                <>
                    <div style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px' }}>📅 Période RSI:</label>
                        <input
                            type="number"
                            value={period}
                            onChange={(e) => {
                                setPeriod(parseInt(e.target.value));
                                updateNodeData({ period: parseInt(e.target.value) });
                            }}
                            style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        />
                    </div>
                    <div style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px' }}>🟢 Surachat (&gt;):</label>
                        <input
                            type="number"
                            value={rsiLevels.overbought}
                            onChange={(e) => {
                                const newLevels = { ...rsiLevels, overbought: parseInt(e.target.value) };
                                setRsiLevels(newLevels);
                                updateNodeData({ rsiLevels: newLevels });
                            }}
                            style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        />
                    </div>
                    <div>
                        <label style={{ fontSize: '12px' }}>🔴 Surendetté (&lt;):</label>
                        <input
                            type="number"
                            value={rsiLevels.oversold}
                            onChange={(e) => {
                                const newLevels = { ...rsiLevels, oversold: parseInt(e.target.value) };
                                setRsiLevels(newLevels);
                                updateNodeData({ rsiLevels: newLevels });
                            }}
                            style={{ width: '100%', padding: '5px', borderRadius: '4px' }}
                        />
                    </div>
                </>
            )}

            <Handle type="source" position={Position.Bottom} id="out" />
        </div>
    );
}