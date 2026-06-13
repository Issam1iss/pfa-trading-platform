// src/components/editor/Sidebar.jsx
import React, { useState } from 'react';

const Sidebar = ({ onAddNode, onDelete, onClear, onExport, onImport, onRunBacktest, isLoading, selectedNode }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    const sidebarButtonStyle = (color, disabled = false) => ({
        width: isExpanded ? '100%' : '40px',
        padding: '10px',
        marginBottom: '8px',
        backgroundColor: disabled ? '#334155' : `${color}20`,
        border: `1px solid ${disabled ? '#475569' : color}`,
        borderRadius: '8px',
        color: disabled ? '#94a3b8' : color,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isExpanded ? 'flex-start' : 'center',
        transition: 'all 0.2s ease',
        fontSize: '14px',
        fontWeight: '500'
    });

    return (
        <div style={{
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            width: isExpanded ? '280px' : '60px',
            backgroundColor: '#0f172a',
            borderRight: '1px solid #334155',
            display: 'flex',
            flexDirection: 'column',
            transition: 'width 0.3s ease',
            zIndex: 100,
            overflow: 'hidden'
        }}>
            {/* Bouton toggle */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                style={{
                    position: 'absolute',
                    right: '-12px',
                    top: '20px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '12px',
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    color: '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 101
                }}
            >
                {isExpanded ? '◀' : '▶'}
            </button>

            <div style={{ padding: '20px', borderBottom: '1px solid #334155' }}>
                {isExpanded && (
                    <>
                        <h2 style={{ color: '#60a5fa', fontSize: '18px', margin: 0 }}>🎯 Strategy Builder</h2>
                        <p style={{ color: '#64748b', fontSize: '11px', marginTop: '5px' }}>No-Code Trading</p>
                    </>
                )}
            </div>

            <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
                {isExpanded && <h3 style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '15px' }}>BLOCS</h3>}
                
                <button onClick={() => onAddNode('indicator')} style={sidebarButtonStyle('#3b82f6')} title="Ajouter un indicateur">
                    <span style={{ fontSize: '20px' }}>📊</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Indicateur</span>}
                </button>

                <button onClick={() => onAddNode('condition')} style={sidebarButtonStyle('#10b981')} title="Ajouter une condition">
                    <span style={{ fontSize: '20px' }}>⚖️</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Condition</span>}
                </button>

                <button onClick={() => onAddNode('action')} style={sidebarButtonStyle('#ef4444')} title="Ajouter une action">
                    <span style={{ fontSize: '20px' }}>⚡</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Action</span>}
                </button>

                <button onClick={() => onAddNode('exit')} style={sidebarButtonStyle('#8b5cf6')} title="Ajouter une condition de sortie">
                    <span style={{ fontSize: '20px' }}>🚪</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Sortie (SL/TP)</span>}
                </button>

                {isExpanded && <div style={{ height: '20px' }} />}
                {isExpanded && <h3 style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '15px' }}>ACTIONS</h3>}

                <button onClick={onDelete} disabled={!selectedNode} style={sidebarButtonStyle('#dc2626', !selectedNode)} title="Supprimer le bloc sélectionné">
                    <span style={{ fontSize: '20px' }}>🗑️</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Supprimer</span>}
                </button>

                <button onClick={onClear} style={sidebarButtonStyle('#64748b')} title="Effacer tout">
                    <span style={{ fontSize: '20px' }}>🧹</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Effacer tout</span>}
                </button>

                <button onClick={onExport} style={sidebarButtonStyle('#8b5cf6')} title="Exporter la stratégie">
                    <span style={{ fontSize: '20px' }}>💾</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Exporter JSON</span>}
                </button>

                <label style={sidebarButtonStyle('#f59e0b')}>
                    <span style={{ fontSize: '20px' }}>📂</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>Importer JSON</span>}
                    <input type="file" accept=".json" onChange={onImport} style={{ display: 'none' }} />
                </label>

                {isExpanded && <div style={{ height: '20px' }} />}
                {isExpanded && <h3 style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '15px' }}>BACKTEST</h3>}

                <button onClick={onRunBacktest} disabled={isLoading} style={sidebarButtonStyle('#4c1d95', isLoading)} title="Lancer le backtest">
                    <span style={{ fontSize: '20px' }}>{isLoading ? '⏳' : '▶'}</span>
                    {isExpanded && <span style={{ marginLeft: '10px' }}>{isLoading ? 'Exécution...' : 'Backtest'}</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
