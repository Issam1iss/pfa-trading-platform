// src/components/editor/CandleModal.jsx
import React, { useState, useEffect } from 'react';

import CandlestickChart from './CandlestickChart';

const CandleModal = ({ isOpen, onClose, candleData }) => {
    const [validatedData, setValidatedData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && candleData && candleData.length > 0) {
            setLoading(true);
            // Valider et formater les données
            const validCandles = candleData
                .filter(c => c && typeof c.open === 'number' && typeof c.high === 'number' && typeof c.low === 'number' && typeof c.close === 'number')
                .map(c => ({
                    ...c,
                    open: Number(c.open),
                    high: Number(c.high),
                    low: Number(c.low),
                    close: Number(c.close),
                    volume: Number(c.volume) || 1000,
                }));
            setValidatedData(validCandles);
            setLoading(false);
        } else {
            setValidatedData([]);
            setLoading(false);
        }
    }, [isOpen, candleData]);

    if (!isOpen) return null;

    const lastPrice = validatedData.length > 0 ? validatedData[validatedData.length - 1].close : null;
    const firstPrice = validatedData.length > 0 ? validatedData[0].close : null;
    const priceChange = firstPrice && lastPrice ? ((lastPrice - firstPrice) / firstPrice * 100).toFixed(2) : 0;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(8px)'
        }} onClick={onClose}>
            <div style={{
                background: '#0f172a',
                borderRadius: '20px',
                width: '95%',
                maxWidth: '1400px',
                height: '90%',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid #334155',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden'
            }} onClick={(e) => e.stopPropagation()}>
                
                {/* Header avec gradient */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 28px',
                    borderBottom: '1px solid #334155',
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
                }}>
                    <div>
                        <h2 style={{ 
                            color: '#f8fafc', 
                            margin: 0,
                            fontSize: '1.4rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <span style={{ fontSize: '28px' }}>📊</span>
                            Analyse Technique - Chandeliers Japonais
                        </h2>
                        <p style={{ color: '#94a3b8', margin: '6px 0 0 0', fontSize: '12px' }}>
                            Visualisation OHLCV avec volumes • Données historiques EUR/USD
                        </p>
                    </div>
                    <button 
                        onClick={onClose}
                        style={{
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid #ef4444',
                            borderRadius: '8px',
                            color: '#ef4444',
                            cursor: 'pointer',
                            padding: '8px 20px',
                            fontSize: '14px',
                            fontWeight: '600',
                            transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.background = '#ef4444';
                            e.target.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                            e.target.style.color = '#ef4444';
                        }}
                    >
                        ✕ Fermer
                    </button>
                </div>
                
                {/* Stats Dashboard */}
                <div style={{
                    display: 'flex',
                    gap: '32px',
                    padding: '16px 28px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155',
                    flexWrap: 'wrap'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#1e293b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📈</div>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>Total Bougies</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '18px' }}>{validatedData.length}</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#1e293b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>⏰</div>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>Timeframe</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '18px' }}>1 Heure</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#1e293b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>💱</div>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>Instrument</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '18px' }}>EUR/USD</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#1e293b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>💰</div>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase' }}>Prix actuel</div>
                            <div style={{ color: priceChange >= 0 ? '#22c55e' : '#ef4444', fontWeight: 'bold', fontSize: '18px' }}>
                                {lastPrice ? lastPrice.toFixed(5) : 'N/A'}
                                {priceChange !== 0 && <span style={{ fontSize: '12px', marginLeft: '8px' }}>({priceChange >= 0 ? '+' : ''}{priceChange}%)</span>}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Graphique Container */}
                <div style={{ 
                    flex: 1, 
                    padding: '20px 24px',
                    background: '#0f172a',
                    minHeight: 0,
                    overflow: 'auto'
                }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#64748b' }}>
                            <div>Chargement des données...</div>
                        </div>
                    ) : validatedData.length > 0 ? (
                        <CandlestickChart data={validatedData} height={500} />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#64748b', gap: '16px' }}>
                            <span style={{ fontSize: '64px' }}>📭</span>
                            <p style={{ margin: 0, fontSize: '16px' }}>Aucune donnée de chandelier disponible</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>Lancez d'abord un backtest pour générer les données</p>
                        </div>
                    )}
                </div>
                
                {/* Legend */}
                <div style={{
                    padding: '12px 28px',
                    borderTop: '1px solid #334155',
                    background: '#0f172a',
                    display: 'flex',
                    gap: '32px',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '24px', height: '24px', background: '#22c55e', borderRadius: '4px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>Bougie HAUSSIÈRE (Close {'>'} Open)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '24px', height: '24px', background: '#ef4444', borderRadius: '4px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>Bougie BAISSIÈRE (Close {'<'} Open)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '30px', height: '2px', background: '#f59e0b', borderRadius: '2px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>Tendance (Moyenne mobile)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '24px', height: '16px', background: '#3b82f6', opacity: 0.5, borderRadius: '2px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>Volume des transactions</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandleModal;