// src/components/editor/BacktestResults.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ComposedChart, Area, Legend, ReferenceLine
} from 'recharts';
import CandleModal from './CandleModal';

export default function BacktestResults({ results, onClose, startDate, endDate }) {
    const [chartData, setChartData] = useState([]);
    const [isChartOpen, setIsChartOpen] = useState(false);
    
    // États pour le zoom
    const [zoomRange, setZoomRange] = useState({ start: 0, end: 100 });
    const [isZooming, setIsZooming] = useState(false);
    const [zoomStartIndex, setZoomStartIndex] = useState(0);
    const chartRef = useRef(null);

    const safeNumber = (value, fallback = 0) => {
        if (value === undefined || value === null) return fallback;
        const num = Number(value);
        return isNaN(num) ? fallback : num;
    };

    const safeToFixed = (value, decimals = 2) => {
        const num = safeNumber(value);
        return num.toFixed(decimals);
    };

    // ✅ EXPORTER LES RÉSULTATS EN JSON AVEC PNL CALCULÉ
    const exportResults = () => {
        if (!results) return;

        const tradesWithPnl = (results.trades || []).map(trade => {
            // ✅ Calculer le PnL si il est à 0 ou non défini
            let pnl = Number(trade.pnl) || 0;
            
            // Si le PnL est à 0 mais qu'on a les prix, on le calcule
            if (pnl === 0 && trade.entryPrice && trade.exitPrice && trade.positionSize) {
                const entry = Number(trade.entryPrice);
                const exit = Number(trade.exitPrice);
                const posSize = Number(trade.positionSize);
                const tradeType = trade.type || 'LONG';
                
                if (tradeType === 'LONG' || tradeType === 'BUY') {
                    pnl = (exit - entry) * posSize;
                } else {
                    pnl = (entry - exit) * posSize;
                }
                
                // Appliquer les frais simplifiés (0.01% + 1€)
                const fees = entry * 0.0001 * posSize + exit * 0.0001 * posSize + 1;
                pnl = pnl - fees;
            }
            
            return {
                type: trade.type || 'BUY',
                entryPrice: Number(trade.entryPrice) || 0,
                exitPrice: Number(trade.exitPrice) || 0,
                entryTimestamp: trade.entryTimestamp || '',
                exitTimestamp: trade.exitTimestamp || '',
                positionSize: Number(trade.positionSize) || 0,
                pnl: pnl,
                returnPercentage: Number(trade.returnPercentage) || 0,
                reason: trade.reason || ''
            };
        });

        const exportData = {
            exportedAt: new Date().toISOString(),
            strategyName: results.strategyName || 'EUR/USD',
            baseCurrency: results.baseCurrency || 'EUR',
            targetCurrency: results.targetCurrency || 'USD',
            period: {
                startDate: startDate || '2024-01-01',
                endDate: endDate || '2024-12-31'
            },
            metrics: {
                totalReturn: safeNumber(results.totalReturn),
                maxDrawdown: safeNumber(results.maxDrawdown),
                winRate: safeNumber(results.winRate),
                profitFactor: safeNumber(results.profitFactor),
                finalCapital: safeNumber(results.finalCapital),
                totalTrades: results.totalTrades || 0,
                executionTimeMs: results.executionTimeMs || 0
            },
            trades: tradesWithPnl,
            equityCurve: (results.equityCurve || []).map(v => Number(v)),
            drawdownCurve: (results.drawdownCurve || []).map(v => Number(v))
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', url);
        linkElement.setAttribute('download', `backtest_results_${new Date().toISOString().slice(0,10)}.json`);
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
        URL.revokeObjectURL(url);
    };

    useEffect(() => {
        if (!results?.equityCurve?.length) return;

        const equityCurve = results.equityCurve || [];
        const rawDrawdown = results.drawdownCurve || [];
        
        let safeDrawdown = rawDrawdown;
        if (safeDrawdown.length < equityCurve.length) {
            const filled = [...safeDrawdown];
            for (let i = filled.length; i < equityCurve.length; i++) {
                filled.push(0);
            }
            safeDrawdown = filled;
        }
        
        safeDrawdown = safeDrawdown.map(v => {
            const num = Number(v);
            return isNaN(num) || num < 0 ? 0 : num;
        });
        
        const step = Math.max(1, Math.floor(equityCurve.length / 200));
        const data = [];
        
        for (let i = 0; i < equityCurve.length; i += step) {
            const idx = Math.min(i, equityCurve.length - 1);
            data.push({
                index: idx,
                equity: Number(equityCurve[idx]) || 0,
                drawdown: safeDrawdown[idx] || 0,
            });
        }
        
        setChartData(data);
        setZoomRange({ start: 0, end: data.length });
    }, [results]);

    const getZoomedData = () => {
        if (!chartData.length) return [];
        const start = Math.floor((zoomRange.start / 100) * chartData.length);
        const end = Math.floor((zoomRange.end / 100) * chartData.length);
        return chartData.slice(start, end);
    };

    const handleMouseDown = (e) => {
        if (!chartRef.current) return;
        const rect = chartRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = (x / rect.width) * 100;
        setZoomStartIndex(percentage);
        setIsZooming(true);
    };

    const handleMouseMove = (e) => {
        if (!isZooming || !chartRef.current) return;
        const rect = chartRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
        setZoomRange({
            start: Math.min(zoomStartIndex, percentage),
            end: Math.max(zoomStartIndex, percentage)
        });
    };

    const handleMouseUp = () => {
        setIsZooming(false);
        if (zoomRange.end - zoomRange.start < 2) {
            setZoomRange({ start: 0, end: 100 });
        }
    };

    const resetZoom = () => {
        setZoomRange({ start: 0, end: 100 });
    };

    if (!results) return null;

    const totalReturn = safeNumber(results.totalReturn);
    const maxDrawdown = safeNumber(results.maxDrawdown);
    const winRate = safeNumber(results.winRate);
    const profitFactor = safeNumber(results.profitFactor);
    const finalCapital = safeNumber(results.finalCapital);
    const trades = results.trades || [];
    const maxBalance = Math.max(...(results.equityCurve || [0]));
    const maxEquityDrawdown = Math.max(...(results.drawdownCurve || [0]));

    const modalStyle = {
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
    };

    const panelStyle = {
        background: 'linear-gradient(145deg, #1e293b, #0f172a)',
        borderRadius: '20px',
        color: '#f8fafc',
        maxWidth: '1200px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        border: '1px solid #334155'
    };

    const metricCardStyle = (color, isHighlighted = false) => ({
        padding: '16px',
        background: isHighlighted ? `linear-gradient(135deg, ${color}20, ${color}10)` : 'rgba(30, 41, 59, 0.8)',
        borderRadius: '12px',
        textAlign: 'center',
        border: `1px solid ${isHighlighted ? color : '#334155'}`,
        transition: 'all 0.3s ease'
    });

    const zoomedData = getZoomedData();

    return (
        <div style={modalStyle}>
            <style>
                {`
                    @keyframes slideUp {
                        from { transform: translateY(30px); opacity: 0; }
                        to { transform: translateY(0); opacity: 1; }
                    }
                    .chart-container {
                        cursor: crosshair;
                        position: relative;
                        user-select: none;
                    }
                    .zoom-overlay {
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: rgba(59, 130, 246, 0.1);
                        border: 2px solid #3b82f6;
                        border-radius: 4px;
                        pointer-events: none;
                        display: ${isZooming ? 'block' : 'none'};
                    }
                `}
            </style>
            
            <div style={{ ...panelStyle, animation: 'slideUp 0.3s ease-out' }}>
                {/* ✅ HEADER AVEC BOUTONS EXPORTER ET FERMER */}
                <div style={{
                    padding: '20px 24px',
                    borderBottom: '1px solid #334155',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    borderRadius: '20px 20px 0 0'
                }}>
                    <div>
                        <h3 style={{ margin: 0, color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '24px' }}>📊</span>
                            Analyse des Performances - Backtest
                        </h3>
                        <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                            {results.baseCurrency || 'EUR'}/{results.targetCurrency || 'USD'} • 
                            {startDate || '2024-01-01'} → {endDate || '2024-12-31'}
                        </p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {/* ✅ BOUTON EXPORTER LES RÉSULTATS */}
                        <button
                            onClick={exportResults}
                            style={{
                                background: 'rgba(34, 197, 94, 0.2)',
                                border: '1px solid #22c55e',
                                borderRadius: '8px',
                                color: '#22c55e',
                                cursor: 'pointer',
                                padding: '8px 16px',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#22c55e';
                                e.currentTarget.style.color = 'white';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(34, 197, 94, 0.2)';
                                e.currentTarget.style.color = '#22c55e';
                            }}
                        >
                            💾 Exporter les résultats
                        </button>
                        
                        {/* ✅ BOUTON FERMER */}
                        <button
                            onClick={onClose}
                            style={{
                                background: 'rgba(239, 68, 68, 0.2)',
                                border: '1px solid #ef4444',
                                borderRadius: '8px',
                                color: '#ef4444',
                                cursor: 'pointer',
                                padding: '8px 16px',
                                fontSize: '14px',
                                fontWeight: '600',
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#ef4444';
                                e.currentTarget.style.color = 'white';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                                e.currentTarget.style.color = '#ef4444';
                            }}
                        >
                            ✕ Fermer
                        </button>
                    </div>
                </div>

                <div style={{ padding: '24px' }}>
                    {/* Métriques */}
                    <div style={{ marginBottom: '24px' }}>
                        <h4 style={{ color: '#cbd5e1', marginBottom: '16px', fontSize: '14px', fontWeight: '600' }}>
                            📈 INDICATEURS CLÉS
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                            <div style={metricCardStyle('#22c55e', totalReturn > 0)}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Rendement</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#22c55e' }}>
                                    {safeToFixed(totalReturn)}%
                                </div>
                            </div>
                            <div style={metricCardStyle('#ef4444', maxDrawdown > 10)}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Max Drawdown</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>
                                    {safeToFixed(maxDrawdown)}%
                                </div>
                            </div>
                            <div style={metricCardStyle('#60a5fa')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Win Rate</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#60a5fa' }}>
                                    {safeToFixed(winRate)}%
                                </div>
                            </div>
                            <div style={metricCardStyle('#eab308')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Capital Final</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#eab308' }}>
                                    {safeToFixed(finalCapital)} {results.targetCurrency || 'USD'}
                                </div>
                            </div>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '12px' }}>
                            <div style={metricCardStyle('#8b5cf6')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Max Balance</div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#8b5cf6' }}>
                                    {safeToFixed(maxBalance)}
                                </div>
                            </div>
                            <div style={metricCardStyle('#f59e0b')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Max Equity Drawdown</div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f59e0b' }}>
                                    {safeToFixed(maxEquityDrawdown)}%
                                </div>
                            </div>
                            <div style={metricCardStyle('#06b6d4')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Total Trades</div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#06b6d4' }}>
                                    {trades.length}
                                </div>
                            </div>
                            <div style={metricCardStyle('#ec489a')}>
                                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Profit Factor</div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ec489a' }}>
                                    {profitFactor === Infinity ? '∞' : safeToFixed(profitFactor)}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Graphique avec zoom */}
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center', 
                            marginBottom: '12px' 
                        }}>
                            <h4 style={{ color: '#cbd5e1', margin: 0, fontSize: '14px', fontWeight: '600' }}>
                                📈 ÉVOLUTION DU CAPITAL & DRAWDOWN
                            </h4>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={resetZoom}
                                    style={{
                                        padding: '4px 12px',
                                        background: '#4c1d95',
                                        border: 'none',
                                        borderRadius: '6px',
                                        color: 'white',
                                        cursor: 'pointer',
                                        fontSize: '11px'
                                    }}
                                >
                                    🔍 Réinitialiser le zoom
                                </button>
                                <span style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center' }}>
                                    {((zoomRange.end - zoomRange.start) / 100 * 100).toFixed(0)}% visible
                                </span>
                            </div>
                        </div>
                        
                        <div 
                            className="chart-container"
                            ref={chartRef}
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            style={{
                                height: '320px',
                                background: 'rgba(0,0,0,0.2)',
                                borderRadius: '12px',
                                padding: '12px',
                                position: 'relative',
                                cursor: 'crosshair'
                            }}
                        >
                            {isZooming && <div className="zoom-overlay" />}
                            
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={zoomedData}>
                                    <defs>
                                        <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0.1}/>
                                        </linearGradient>
                                        <linearGradient id="colorDrawdown" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis 
                                        dataKey="index" 
                                        stroke="#94a3b8" 
                                        tick={{ fontSize: 10 }}
                                        domain={['dataMin', 'dataMax']}
                                    />
                                    <YAxis 
                                        stroke="#94a3b8" 
                                        tick={{ fontSize: 10 }}
                                        domain={['auto', 'auto']}
                                        label={{ value: 'Capital', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }}
                                    />
                                    <YAxis 
                                        yAxisId="drawdown"
                                        orientation="right"
                                        stroke="#ef4444"
                                        tick={{ fontSize: 10 }}
                                        domain={[0, 'auto']}
                                        label={{ value: 'Drawdown %', angle: 90, position: 'insideRight', fill: '#ef4444', fontSize: 11 }}
                                    />
                                    <Tooltip 
                                        contentStyle={{
                                            backgroundColor: '#1e293b',
                                            borderColor: '#334155',
                                            borderRadius: '8px',
                                            color: '#f8fafc'
                                        }}
                                        formatter={(value, name) => {
                                            if (name === 'Capital') return [safeToFixed(value), 'Capital'];
                                            if (name === 'Drawdown') return [safeToFixed(value) + '%', 'Drawdown'];
                                            return [value, name];
                                        }}
                                    />
                                    <Legend />
                                    
                                    <Area
                                        type="monotone"
                                        dataKey="equity"
                                        stroke="#3b82f6"
                                        fill="url(#colorEquity)"
                                        strokeWidth={2}
                                        name="Capital"
                                    />
                                    
                                    <Area
                                        yAxisId="drawdown"
                                        type="monotone"
                                        dataKey="drawdown"
                                        stroke="#ef4444"
                                        fill="url(#colorDrawdown)"
                                        strokeWidth={1.5}
                                        name="Drawdown"
                                    />
                                    
                                    <ReferenceLine y={0} stroke="#334155" strokeDasharray="3 3" />
                                </ComposedChart>
                            </ResponsiveContainer>
                            
                            <div style={{
                                position: 'absolute',
                                bottom: '10px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                fontSize: '10px',
                                color: '#64748b',
                                background: 'rgba(15, 23, 42, 0.8)',
                                padding: '2px 12px',
                                borderRadius: '12px',
                                pointerEvents: 'none'
                            }}>
                                Cliquez-glissez pour zoomer
                            </div>
                        </div>
                    </div>

                    {/* Tableau des trades */}
                    <div style={{ marginTop: '20px' }}>
                        <h4 style={{ color: '#94a3b8', marginBottom: '10px' }}>📋 Détail des Trades</h4>
                        <div style={{
                            overflowX: 'auto',
                            borderRadius: '12px',
                            border: '1px solid #334155',
                            maxHeight: '250px',
                            overflowY: 'auto'
                        }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '13px'
                            }}>
                                <thead>
                                    <tr style={{
                                        background: '#0f172a',
                                        borderBottom: '1px solid #334155',
                                        position: 'sticky',
                                        top: 0,
                                        zIndex: 10
                                    }}>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>#</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Type</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Entrée</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Sortie</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'right', color: '#94a3b8' }}>Prix Entrée</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'right', color: '#94a3b8' }}>Prix Sortie</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'right', color: '#94a3b8' }}>PnL (€)</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'center', color: '#94a3b8' }}>Résultat</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'center', color: '#94a3b8' }}>Raison</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {trades.map((trade, idx) => {
                                        let pnl = 0;
                                        if (trade.pnl !== undefined && trade.pnl !== null) {
                                            pnl = Number(trade.pnl);
                                        } else {
                                            const entry = Number(trade.entryPrice) || 0;
                                            const exit = Number(trade.exitPrice) || 0;
                                            const posSize = Number(trade.positionSize) || 10000;
                                            if (entry > 0 && exit > 0) {
                                                pnl = (exit - entry) * posSize;
                                                const fees = entry * 0.0001 * posSize + exit * 0.0001 * posSize + 1;
                                                pnl = pnl - fees;
                                            }
                                        }
                                        
                                        const isWin = pnl > 0.001;
                                        const pnlDisplay = pnl.toFixed(2);
                                        const returnPct = trade.returnPercentage || 0;
                                        const tradeType = trade.type || (isWin ? 'BUY' : 'SELL');
                                        const reason = trade.reason || (isWin ? 'Profit' : 'Loss');

                                        return (
                                            <tr
                                                key={idx}
                                                style={{
                                                    borderBottom: '1px solid #334155',
                                                    background: idx % 2 === 0 ? 'rgba(30, 41, 59, 0.3)' : 'transparent'
                                                }}
                                            >
                                                <td style={{ padding: '10px 12px', color: '#64748b' }}>{idx + 1}</td>
                                                <td style={{ padding: '10px 12px' }}>
                                                    <span style={{
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '11px',
                                                        fontWeight: 'bold',
                                                        background: isWin ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                                        color: isWin ? '#22c55e' : '#ef4444'
                                                    }}>
                                                        {tradeType}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px 12px', fontSize: '12px' }}>
                                                    {trade.entryTimestamp?.split(' ')[0] || 'N/A'}
                                                    <span style={{ color: '#64748b', fontSize: '10px', display: 'block' }}>
                                                        {trade.entryTimestamp?.split(' ')[1] || ''}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px 12px', fontSize: '12px' }}>
                                                    {trade.exitTimestamp?.split(' ')[0] || 'N/A'}
                                                    <span style={{ color: '#64748b', fontSize: '10px', display: 'block' }}>
                                                        {trade.exitTimestamp?.split(' ')[1] || ''}
                                                    </span>
                                                    <span style={{ color: '#64748b', fontSize: '9px', display: 'block' }}>
                                                        {reason}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                                    {trade.entryPrice?.toFixed(5) || 'N/A'}
                                                </td>
                                                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                                    {trade.exitPrice?.toFixed(5) || 'N/A'}
                                                </td>
                                                <td style={{
                                                    padding: '10px 12px',
                                                    textAlign: 'right',
                                                    color: isWin ? '#22c55e' : '#ef4444',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {isWin ? '+' : ''}{pnlDisplay}€
                                                    <span style={{ fontSize: '10px', color: '#64748b', display: 'block' }}>
                                                        ({returnPct >= 0 ? '+' : ''}{returnPct.toFixed(2)}%)
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '2px 10px',
                                                        borderRadius: '4px',
                                                        fontSize: '10px',
                                                        fontWeight: 'bold',
                                                        background: isWin ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                                        color: isWin ? '#22c55e' : '#ef4444'
                                                    }}>
                                                        {isWin ? '✅ GAGNANT' : '❌ PERDANT'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '10px 12px', textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>
                                                    {reason}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {trades.length === 0 && (
                            <div style={{
                                textAlign: 'center',
                                padding: '40px',
                                color: '#64748b',
                                background: 'rgba(30, 41, 59, 0.3)',
                                borderRadius: '12px'
                            }}>
                                <span style={{ fontSize: '48px' }}>📭</span>
                                <p>Aucun trade n'a été exécuté pendant cette période</p>
                            </div>
                        )}
                    </div>

                    {/* Bouton Chandeliers */}
                    <button
                        onClick={() => setIsChartOpen(true)}
                        style={{
                            width: '100%',
                            padding: '12px',
                            marginTop: '20px',
                            background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '14px',
                            transition: 'transform 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        📈 Voir graphique Chandeliers détaillé
                    </button>
                </div>
            </div>

            {/* Modal Chandeliers */}
            <CandleModal
                isOpen={isChartOpen}
                onClose={() => setIsChartOpen(false)}
                candleData={results.candles || []}
                baseCurrency={results.baseCurrency || 'EUR'}
                targetCurrency={results.targetCurrency || 'USD'}
            />
        </div>
    );
}