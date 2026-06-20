// src/components/editor/CandleModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import CandlestickChart from './CandlestickChart';

// ✅ SUPPRIMER LES VALEURS PAR DÉFAUT - les devises viennent du parent
const CandleModal = ({ isOpen, onClose, candleData, baseCurrency, targetCurrency }) => {
    const [validatedData, setValidatedData] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [playSpeed, setPlaySpeed] = useState(1);
    const [animatedData, setAnimatedData] = useState([]);
    const animationRef = useRef(null);

    const [currentCandleInfo, setCurrentCandleInfo] = useState({
        timestamp: '',
        open: 0,
        high: 0,
        low: 0,
        close: 0,
        volume: 0,
        index: 0,
        total: 0
    });

    useEffect(() => {
        if (isOpen && candleData && candleData.length > 0) {
            setLoading(true);
            const validCandles = candleData
                .filter(c => c && typeof c.open === 'number' && typeof c.high === 'number' && typeof c.low === 'number' && typeof c.close === 'number')
                .map(c => ({
                    ...c,
                    open: Number(c.open),
                    high: Number(c.high),
                    low: Number(c.low),
                    close: Number(c.close),
                    volume: Number(c.volume) || 0,
                }));
            setValidatedData(validCandles);
            setAnimatedData([]);
            setCurrentStep(0);
            setIsPlaying(false);
            setLoading(false);
            
            if (validCandles.length > 0) {
                setCurrentCandleInfo({
                    ...validCandles[0],
                    index: 0,
                    total: validCandles.length
                });
            }
        } else {
            setValidatedData([]);
            setAnimatedData([]);
            setLoading(false);
        }
    }, [isOpen, candleData]);

    // ... le reste des useEffect reste identique ...

    // ✅ FORMATER LA DATE
    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        try {
            const date = new Date(timestamp);
            return date.toLocaleString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return timestamp;
        }
    };

    // ✅ FORMER LE PRIX AVEC LA BONNE DEVISE (DYNAMIQUE)
    const formatPrice = (price) => {
        if (!price) return 'N/A';
        return `${targetCurrency || 'USD'} ${price.toFixed(5)}`;
    };

    // ✅ AFFICHER LA PAIRE DE DEVISES
    const getCurrencyPair = () => {
        if (baseCurrency && targetCurrency) {
            return `${baseCurrency}/${targetCurrency}`;
        }
        return 'EUR/USD';
    };

    if (!isOpen) return null;

    const lastPrice = validatedData.length > 0 ? validatedData[validatedData.length - 1].close : null;
    const firstPrice = validatedData.length > 0 ? validatedData[0].close : null;
    const priceChange = firstPrice && lastPrice ? ((lastPrice - firstPrice) / firstPrice * 100).toFixed(2) : 0;
    
    const displayData = (isPlaying || currentStep > 0) && animatedData.length > 0 ? animatedData : validatedData;
    const progress = validatedData.length > 0 ? Math.round((currentStep / validatedData.length) * 100) : 0;

    // ✅ RÉCUPÉRER LA DATE DE LA BOUGIE ACTUELLE
    const currentDate = currentCandleInfo.timestamp ? formatDate(currentCandleInfo.timestamp) : 'N/A';
    const currentPrice = currentCandleInfo.close ? formatPrice(currentCandleInfo.close) : 'N/A';
    const currentVolume = currentCandleInfo.volume || 0;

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
                
                {/* Header */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px 24px',
                    borderBottom: '1px solid #334155',
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
                }}>
                    <div>
                        <h2 style={{ 
                            color: '#f8fafc', 
                            margin: 0,
                            fontSize: '1.3rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <span style={{ fontSize: '24px' }}>📊</span>
                            Analyse Technique - Chandeliers Japonais
                        </h2>
                        <p style={{ color: '#94a3b8', margin: '4px 0 0 0', fontSize: '12px' }}>
                            Visualisation OHLCV • Données historiques {getCurrencyPair()}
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
                
                {/* Stats Dashboard - AVEC DATE ET DEVISES DYNAMIQUES */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '12px',
                    padding: '12px 24px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155'
                }}>
                    {/* Bougies */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>📈</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Bougies</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '16px' }}>
                                {displayData.length}/{validatedData.length}
                            </div>
                        </div>
                    </div>
                    
                    {/* ✅ DATE EN TEMPS RÉEL */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>📅</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Date</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '14px' }}>
                                {currentDate}
                            </div>
                        </div>
                    </div>
                    
                    {/* ✅ PAIRE DE DEVISES DYNAMIQUE */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>💱</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Paire</div>
                            <div style={{ color: '#f8fafc', fontWeight: 'bold', fontSize: '16px' }}>
                                {getCurrencyPair()}
                            </div>
                        </div>
                    </div>
                    
                    {/* ✅ PRIX AVEC BONNE DEVISE */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>💰</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Prix</div>
                            <div style={{ color: priceChange >= 0 ? '#22c55e' : '#ef4444', fontWeight: 'bold', fontSize: '16px' }}>
                                {currentPrice}
                            </div>
                        </div>
                    </div>
                    
                    {/* Variation */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>📊</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Var.</div>
                            <div style={{ color: priceChange >= 0 ? '#22c55e' : '#ef4444', fontWeight: 'bold', fontSize: '16px' }}>
                                {priceChange}%
                            </div>
                        </div>
                    </div>
                    
                    {/* Progression */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>⏳</span>
                        <div>
                            <div style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase' }}>Progression</div>
                            <div style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '16px' }}>
                                {progress}%
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contrôles d'animation */}
                <div style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px 24px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155',
                    flexWrap: 'wrap'
                }}>
                    <button
                        onClick={() => {
                            if (isPlaying) {
                                setIsPlaying(false);
                                clearInterval(animationRef.current);
                            } else {
                                if (currentStep >= validatedData.length - 1) {
                                    setCurrentStep(0);
                                    setAnimatedData([]);
                                }
                                setIsPlaying(true);
                            }
                        }}
                        style={{
                            padding: '6px 16px',
                            background: isPlaying ? '#ef4444' : '#22c55e',
                            border: 'none',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: '13px'
                        }}
                    >
                        {isPlaying ? '⏹ Arrêter' : '▶ Play'}
                    </button>

                    <button
                        onClick={resetAnimation}
                        style={{
                            padding: '6px 12px',
                            background: '#334155',
                            border: 'none',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '12px'
                        }}
                    >
                        ⏮ Début
                    </button>

                    <button
                        onClick={goToEnd}
                        style={{
                            padding: '6px 12px',
                            background: '#334155',
                            border: 'none',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '12px'
                        }}
                    >
                        ⏭ Fin
                    </button>

                    <div style={{ flex: 1 }}>
                        <input
                            type="range"
                            min="0"
                            max={Math.max(0, validatedData.length - 1)}
                            value={currentStep}
                            onChange={(e) => {
                                const step = parseInt(e.target.value);
                                setCurrentStep(step);
                                if (step === 0) {
                                    setAnimatedData([]);
                                } else if (validatedData.length > 0) {
                                    setAnimatedData(validatedData.slice(0, step + 1));
                                }
                            }}
                            style={{
                                width: '100%',
                                background: '#334155',
                                height: '4px',
                                borderRadius: '2px',
                                cursor: 'pointer'
                            }}
                        />
                    </div>

                    <select
                        value={playSpeed}
                        onChange={(e) => setPlaySpeed(parseFloat(e.target.value))}
                        style={{
                            padding: '4px 8px',
                            background: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '12px'
                        }}
                    >
                        <option value="0.5">0.5x</option>
                        <option value="1">1x</option>
                        <option value="2">2x</option>
                        <option value="4">4x</option>
                        <option value="8">8x</option>
                    </select>

                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {currentStep + 1}/{validatedData.length || 0}
                    </span>
                </div>
                
                {/* Graphique Container */}
                <div style={{ 
                    flex: 1, 
                    padding: '16px 20px',
                    background: '#0f172a',
                    minHeight: 0,
                    overflow: 'auto'
                }}>
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#64748b' }}>
                            <div>Chargement des données...</div>
                        </div>
                    ) : displayData && displayData.length > 0 ? (
                        <CandlestickChart 
                            data={displayData} 
                            height={450}
                            baseCurrency={baseCurrency || 'EUR'}
                            targetCurrency={targetCurrency || 'USD'}
                            showVolume={false}
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#64748b', gap: '16px' }}>
                            <span style={{ fontSize: '64px' }}>📭</span>
                            <p style={{ margin: 0, fontSize: '16px' }}>Aucune donnée de chandelier disponible</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>Lancez d'abord un backtest pour générer les données</p>
                        </div>
                    )}
                </div>
                
                {/* Légende simplifiée */}
                <div style={{
                    padding: '10px 24px',
                    borderTop: '1px solid #334155',
                    background: '#0f172a',
                    display: 'flex',
                    gap: '24px',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '20px', height: '20px', background: '#22c55e', borderRadius: '3px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '11px' }}>Haussier (Close &gt; Open)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '20px', height: '20px', background: '#ef4444', borderRadius: '3px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '11px' }}>Baissier (Close &lt; Open)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '24px', height: '2px', background: '#f59e0b', borderRadius: '2px' }} />
                        <span style={{ color: '#cbd5e1', fontSize: '11px' }}>Tendance (SMA)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandleModal;