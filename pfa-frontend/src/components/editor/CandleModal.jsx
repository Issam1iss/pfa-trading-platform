// src/components/editor/CandleModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { createChart, CrosshairMode } from 'lightweight-charts';
import {
    X,
    Play,
    Pause,
    SkipBack,
    SkipForward,
    ChevronRight,
    ChevronLeft,
    TrendingUp,
    TrendingDown,
    BarChart3,
    LineChart,
    Activity,
    Gauge,
    Box,
    Volume2,
    Currency,
    DollarSign,
    CandlestickChart,
    Sparkles,
    Circle,
    CircleDot,
    Square,
    AlertCircle,
    Eye,
    EyeOff,
    Zap
} from 'lucide-react';

const CandleModal = ({ isOpen, onClose, candleData, baseCurrency = 'EUR', targetCurrency = 'USD', strategyNodes = [] }) => {
    const [validatedData, setValidatedData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [displayData, setDisplayData] = useState([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playSpeed, setPlaySpeed] = useState(1);
    
    // ✅ ÉTAT DES INDICATEURS
    const [showIndicators, setShowIndicators] = useState({
        sma: false,
        ema: false,
        rsi: false,
        macd: false,
        bollinger: false,
        volume: false
    });

    const animationRef = useRef(null);
    const chartRef = useRef(null);
    const containerRef = useRef(null);
    const initializedRef = useRef(false);

    // ✅ DÉTECTION DES INDICATEURS À L'OUVERTURE
    useEffect(() => {
        console.log("=== CandleModal - Détection des indicateurs ===");
        console.log("isOpen:", isOpen);
        console.log("strategyNodes:", strategyNodes);
        console.log("initializedRef.current:", initializedRef.current);
        
        if (isOpen && !initializedRef.current) {
            const indicators = {
                sma: false,
                ema: false,
                rsi: false,
                macd: false,
                bollinger: false,
                volume: true
            };

            // ✅ PARCOURIR LES NŒUDS POUR DÉTECTER LES INDICATEURS
            if (strategyNodes && strategyNodes.length > 0) {
                console.log("📊 Analyse des nœuds de stratégie...");
                strategyNodes.forEach(node => {
                    console.log("  Nœud:", node.type, node.data?.type);
                    if (node.type === 'indicator') {
                        const indicatorType = node.data?.type || '';
                        console.log("    Indicateur trouvé:", indicatorType);
                        switch(indicatorType) {
                            case 'SMA':
                                indicators.sma = true;
                                console.log("    ✅ SMA activé");
                                break;
                            case 'EMA':
                                indicators.ema = true;
                                console.log("    ✅ EMA activé");
                                break;
                            case 'RSI':
                                indicators.rsi = true;
                                console.log("    ✅ RSI activé");
                                break;
                            case 'MACD':
                                indicators.macd = true;
                                console.log("    ✅ MACD activé");
                                break;
                            case 'BB':
                            case 'Bollinger Bands':
                                indicators.bollinger = true;
                                console.log("    ✅ Bollinger activé");
                                break;
                            default:
                                console.log("    ⚠️ Indicateur non reconnu:", indicatorType);
                                break;
                        }
                    }
                });
            } else {
                console.log("⚠️ Aucun nœud de stratégie trouvé");
            }

            console.log(" Indicateurs détectés:", indicators);
            setShowIndicators(indicators);
            initializedRef.current = true;
        }
        
        // ✅ RÉINITIALISER QUAND LE MODAL SE FERME
        if (!isOpen) {
            initializedRef.current = false;
        }
    }, [isOpen, strategyNodes]);

    // GETTERS POUR LES DEVISES
    const getCurrencyPair = () => {
        return `${baseCurrency}/${targetCurrency}`;
    };

    const getFullCurrencyName = (code) => {
        const names = {
            'EUR': 'Euro',
            'USD': 'Dollar US',
            'GBP': 'Livre Sterling',
            'JPY': 'Yen Japonais',
            'CHF': 'Franc Suisse',
            'CAD': 'Dollar Canadien',
            'AUD': 'Dollar Australien',
            'NZD': 'Dollar Néo-Zélandais',
            'MAD': 'Dirham Marocain'
        };
        return names[code] || code;
    };

    // Initialisation des données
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
            setDisplayData([]);
            setCurrentStep(0);
            setIsPlaying(false);
            setLoading(false);
        }
    }, [isOpen, candleData]);

    // Animation
    useEffect(() => {
        if (isPlaying && validatedData.length > 0) {
            animationRef.current = setInterval(() => {
                setCurrentStep(prev => {
                    if (prev >= validatedData.length - 1) {
                        setIsPlaying(false);
                        clearInterval(animationRef.current);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 200 / playSpeed);
        }
        return () => clearInterval(animationRef.current);
    }, [isPlaying, playSpeed, validatedData.length]);

    // Mise à jour des données affichées
    useEffect(() => {
        if (currentStep > 0 && validatedData.length > 0) {
            setDisplayData(validatedData.slice(0, currentStep + 1));
        } else if (currentStep === 0 && validatedData.length > 0) {
            setDisplayData([validatedData[0]]);
        } else if (!isPlaying && currentStep === 0) {
            setDisplayData(validatedData);
        }
    }, [currentStep, validatedData, isPlaying]);

    // Création du graphique
    useEffect(() => {
        if (!containerRef.current || displayData.length === 0) return;

        if (chartRef.current) {
            try { chartRef.current.remove(); } catch(e) {}
            chartRef.current = null;
        }

        const container = containerRef.current;
        const width = container.clientWidth;
        const height = 500;

        try {
            const chart = createChart(container, {
                width: width,
                height: height,
                layout: {
                    background: { color: '#0f172a' },
                    textColor: '#e2e8f0',
                    fontSize: 11,
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                },
                grid: {
                    vertLines: { color: '#1e293b', style: 1, visible: true },
                    horzLines: { color: '#1e293b', style: 1, visible: true },
                },
                crosshair: {
                    mode: CrosshairMode.Normal,
                    vertLine: { color: '#3b82f6', width: 1, style: 2, visible: true, labelVisible: true },
                    horzLine: { color: '#3b82f6', width: 1, style: 2, visible: true, labelVisible: true },
                },
                rightPriceScale: {
                    borderColor: '#334155',
                    borderVisible: true,
                    scaleMargins: { top: 0.05, bottom: showIndicators.volume ? 0.25 : 0.05 },
                    autoScale: true,
                },
                timeScale: {
                    borderColor: '#334155',
                    borderVisible: true,
                    timeVisible: true,
                    secondsVisible: false,
                    tickMarkFormatter: (time) => {
                        const date = new Date(time * 1000);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
                    },
                    visible: true,
                    minBarSpacing: 6,
                },
                handleScroll: { mouseWheel: true, pressedMouseMove: true },
                handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
            });

            // Chandeliers
            const candlestickSeries = chart.addCandlestickSeries({
                upColor: '#22c55e',
                downColor: '#ef4444',
                borderUpColor: '#22c55e',
                borderDownColor: '#ef4444',
                wickUpColor: '#22c55e',
                wickDownColor: '#ef4444',
                borderVisible: true,
                borderSize: 1,
                wickVisible: true,
            });

            const formattedData = displayData.map((candle, index) => ({
                time: Math.floor(new Date(candle.timestamp).getTime() / 1000) || 
                      Math.floor(Date.now() / 1000) - (displayData.length - index) * 3600,
                open: Number(candle.open),
                high: Number(candle.high),
                low: Number(candle.low),
                close: Number(candle.close),
            }));

            candlestickSeries.setData(formattedData);

            // SMA
            if (showIndicators.sma) {
                const smaPeriod = 20;
                if (formattedData.length > smaPeriod) {
                    const smaData = [];
                    for (let i = smaPeriod - 1; i < formattedData.length; i++) {
                        let sum = 0;
                        for (let j = i - smaPeriod + 1; j <= i; j++) {
                            sum += formattedData[j].close;
                        }
                        smaData.push({ time: formattedData[i].time, value: sum / smaPeriod });
                    }
                    const smaSeries = chart.addLineSeries({
                        color: '#f59e0b',
                        lineWidth: 2,
                        title: `SMA ${smaPeriod}`,
                        priceLineVisible: false,
                    });
                    smaSeries.setData(smaData);
                }
            }

            // EMA
            if (showIndicators.ema) {
                const emaPeriod = 12;
                if (formattedData.length > emaPeriod) {
                    const emaData = [];
                    let ema = formattedData[0].close;
                    for (let i = 0; i < formattedData.length; i++) {
                        if (i === 0) {
                            ema = formattedData[i].close;
                        } else {
                            const multiplier = 2 / (emaPeriod + 1);
                            ema = (formattedData[i].close - ema) * multiplier + ema;
                        }
                        emaData.push({ time: formattedData[i].time, value: ema });
                    }
                    const emaSeries = chart.addLineSeries({
                        color: '#06b6d4',
                        lineWidth: 2,
                        title: `EMA ${emaPeriod}`,
                        priceLineVisible: false,
                    });
                    emaSeries.setData(emaData);
                }
            }

            // RSI
            if (showIndicators.rsi) {
                const rsiPeriod = 14;
                if (formattedData.length > rsiPeriod) {
                    const rsiData = [];
                    for (let i = rsiPeriod; i < formattedData.length; i++) {
                        let gains = 0, losses = 0;
                        for (let j = i - rsiPeriod + 1; j <= i; j++) {
                            const change = formattedData[j].close - formattedData[j-1].close;
                            if (change > 0) gains += change;
                            else losses -= change;
                        }
                        const avgGain = gains / rsiPeriod;
                        const avgLoss = losses / rsiPeriod;
                        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
                        const rsi = 100 - (100 / (1 + rs));
                        rsiData.push({ time: formattedData[i].time, value: rsi });
                    }
                    const rsiSeries = chart.addLineSeries({
                        color: '#8b5cf6',
                        lineWidth: 2,
                        title: 'RSI 14',
                        priceScaleId: 'rsi',
                        priceFormat: { type: 'custom', minMove: 0.01, formatter: (price) => price.toFixed(1) },
                    });
                    rsiSeries.setData(rsiData);
                    
                    try {
                        chart.addPriceLine({
                            price: 70,
                            color: '#ef4444',
                            lineWidth: 1,
                            lineStyle: 2,
                            axisLabelVisible: true,
                            title: 'Suracheté (70)',
                            priceScaleId: 'rsi',
                        });
                        chart.addPriceLine({
                            price: 30,
                            color: '#22c55e',
                            lineWidth: 1,
                            lineStyle: 2,
                            axisLabelVisible: true,
                            title: 'Survente (30)',
                            priceScaleId: 'rsi',
                        });
                    } catch(e) {}
                }
            }

            // MACD
            if (showIndicators.macd) {
                const fastPeriod = 12;
                const slowPeriod = 26;
                const signalPeriod = 9;
                if (formattedData.length > slowPeriod) {
                    let fastEMA = formattedData[0].close;
                    const fastEMAData = [];
                    for (let i = 0; i < formattedData.length; i++) {
                        if (i === 0) fastEMA = formattedData[i].close;
                        else {
                            const multiplier = 2 / (fastPeriod + 1);
                            fastEMA = (formattedData[i].close - fastEMA) * multiplier + fastEMA;
                        }
                        fastEMAData.push(fastEMA);
                    }
                    
                    let slowEMA = formattedData[0].close;
                    const slowEMAData = [];
                    for (let i = 0; i < formattedData.length; i++) {
                        if (i === 0) slowEMA = formattedData[i].close;
                        else {
                            const multiplier = 2 / (slowPeriod + 1);
                            slowEMA = (formattedData[i].close - slowEMA) * multiplier + slowEMA;
                        }
                        slowEMAData.push(slowEMA);
                    }
                    
                    const macdData = [];
                    for (let i = 0; i < formattedData.length; i++) {
                        macdData.push({ 
                            time: formattedData[i].time, 
                            value: fastEMAData[i] - slowEMAData[i] 
                        });
                    }
                    
                    const signalData = [];
                    let signalEMA = macdData[0]?.value || 0;
                    for (let i = 0; i < macdData.length; i++) {
                        if (i === 0) signalEMA = macdData[i].value;
                        else {
                            const multiplier = 2 / (signalPeriod + 1);
                            signalEMA = (macdData[i].value - signalEMA) * multiplier + signalEMA;
                        }
                        signalData.push({ time: macdData[i].time, value: signalEMA });
                    }
                    
                    const histogramData = [];
                    for (let i = 0; i < macdData.length; i++) {
                        histogramData.push({
                            time: macdData[i].time,
                            value: macdData[i].value - (signalData[i]?.value || 0),
                            color: (macdData[i].value - (signalData[i]?.value || 0)) >= 0 ? '#22c55e' : '#ef4444'
                        });
                    }
                    
                    const macdSeries = chart.addLineSeries({
                        color: '#22c55e',
                        lineWidth: 2,
                        title: 'MACD',
                        priceScaleId: 'macd',
                    });
                    macdSeries.setData(macdData);
                    
                    const signalSeries = chart.addLineSeries({
                        color: '#ef4444',
                        lineWidth: 1,
                        lineStyle: 2,
                        title: 'Signal',
                        priceScaleId: 'macd',
                    });
                    signalSeries.setData(signalData);
                    
                    const histogramSeries = chart.addHistogramSeries({
                        color: '#3b82f6',
                        priceScaleId: 'macd',
                        scaleMargins: { top: 0.8, bottom: 0 },
                    });
                    histogramSeries.setData(histogramData);
                }
            }

            // Bollinger Bands
            if (showIndicators.bollinger) {
                const bbPeriod = 20;
                const bbStdDev = 2;
                if (formattedData.length > bbPeriod) {
                    const upperData = [], lowerData = [];
                    for (let i = bbPeriod - 1; i < formattedData.length; i++) {
                        let sum = 0, sumSq = 0;
                        for (let j = i - bbPeriod + 1; j <= i; j++) {
                            sum += formattedData[j].close;
                        }
                        const mean = sum / bbPeriod;
                        for (let j = i - bbPeriod + 1; j <= i; j++) {
                            sumSq += Math.pow(formattedData[j].close - mean, 2);
                        }
                        const std = Math.sqrt(sumSq / bbPeriod);
                        upperData.push({ time: formattedData[i].time, value: mean + bbStdDev * std });
                        lowerData.push({ time: formattedData[i].time, value: mean - bbStdDev * std });
                    }
                    const upperSeries = chart.addLineSeries({
                        color: '#ec489a',
                        lineWidth: 1,
                        lineStyle: 2,
                        title: 'Bollinger Upper',
                        priceLineVisible: false,
                    });
                    upperSeries.setData(upperData);
                    const lowerSeries = chart.addLineSeries({
                        color: '#ec489a',
                        lineWidth: 1,
                        lineStyle: 2,
                        title: 'Bollinger Lower',
                        priceLineVisible: false,
                    });
                    lowerSeries.setData(lowerData);
                }
            }

            const lastPrice = formattedData[formattedData.length - 1].close;
            const firstPrice = formattedData[0].close;
            const priceChange = ((lastPrice - firstPrice) / firstPrice) * 100;
            try {
                chart.addPriceLine({
                    price: lastPrice,
                    color: priceChange >= 0 ? '#22c55e' : '#ef4444',
                    lineWidth: 1,
                    lineStyle: 2,
                    axisLabelVisible: true,
                    title: `${targetCurrency} ${lastPrice.toFixed(5)} (${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%)`,
                });
            } catch(e) {}

            chart.timeScale().fitContent();
            chartRef.current = chart;

            const handleResize = () => {
                if (chartRef.current && containerRef.current) {
                    chartRef.current.applyOptions({ width: containerRef.current.clientWidth });
                    chartRef.current.timeScale().fitContent();
                }
            };
            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
                if (chartRef.current) {
                    try { chartRef.current.remove(); } catch(e) {}
                }
            };

        } catch (error) {
            console.error("Erreur création graphique:", error);
        }
    }, [displayData, showIndicators]);

    if (!isOpen) return null;

    const progress = validatedData.length > 0 ? Math.round((currentStep / validatedData.length) * 100) : 0;
    const currentCandle = displayData[displayData.length - 1] || null;

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(8px)',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
        }} onClick={onClose}>
            <div style={{
                background: '#0f172a',
                borderRadius: '20px',
                width: '95%',
                maxWidth: '1400px',
                height: '92%',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid #334155',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                overflow: 'hidden',
                fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
            }} onClick={(e) => e.stopPropagation()}>
                
                {/* HEADER */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 24px',
                    borderBottom: '1px solid #334155',
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: 'rgba(75, 85, 99, 0.3)',
                            padding: '6px 16px',
                            borderRadius: '10px',
                            border: '1px solid #4c1d95'
                        }}>
                            <CandlestickChart size={20} color="#60a5fa" />
                            <div>
                                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#60a5fa' }}>
                                    {getCurrencyPair()}
                                </div>
                                <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                                    {getFullCurrencyName(baseCurrency)} / {getFullCurrencyName(targetCurrency)}
                                </div>
                            </div>
                        </div>
                        
                        <div style={{ height: '30px', width: '1px', background: '#334155' }} />
                        
                        <div>
                            <h2 style={{ color: '#f8fafc', margin: 0, fontSize: '1.2rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <BarChart3 size={20} color="#60a5fa" />
                                Chandeliers Japonais
                            </h2>
                            <p style={{ color: '#94a3b8', margin: '2px 0 0 0', fontSize: '11px' }}>
                                {validatedData.length} bougies
                                {currentCandle && ` • ${currentCandle.timestamp}`}
                            </p>
                        </div>
                    </div>
                    
                    <button onClick={onClose} style={{
                        background: 'rgba(239,68,68,0.2)',
                        border: '1px solid #ef4444',
                        borderRadius: '8px',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '6px 16px',
                        fontSize: '13px',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.2)'; e.currentTarget.style.color = '#ef4444'; }}>
                        <X size={14} />
                        Fermer
                    </button>
                </div>

                {/* Stats rapides */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                    gap: '4px',
                    padding: '4px 24px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155',
                    fontSize: '10px',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                }}>
                    <div><span style={{ color: '#64748b' }}>Paire:</span> <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>{getCurrencyPair()}</span></div>
                    <div><span style={{ color: '#64748b' }}>Bougies:</span> <span style={{ color: '#f8fafc', fontWeight: 'bold' }}>{displayData.length}/{validatedData.length}</span></div>
                    <div><span style={{ color: '#64748b' }}>Progression:</span> <span style={{ color: '#60a5fa', fontWeight: 'bold' }}>{progress}%</span></div>
                    {currentCandle && (
                        <>
                            <div><span style={{ color: '#64748b' }}>Open:</span> <span style={{ color: '#f8fafc' }}>{currentCandle.open.toFixed(5)}</span></div>
                            <div><span style={{ color: '#64748b' }}>High:</span> <span style={{ color: '#22c55e' }}>{currentCandle.high.toFixed(5)}</span></div>
                            <div><span style={{ color: '#64748b' }}>Low:</span> <span style={{ color: '#ef4444' }}>{currentCandle.low.toFixed(5)}</span></div>
                            <div><span style={{ color: '#64748b' }}>Close:</span> <span style={{ color: currentCandle.close >= currentCandle.open ? '#22c55e' : '#ef4444', fontWeight: 'bold' }}>
                                {currentCandle.close.toFixed(5)}
                            </span></div>
                            <div><span style={{ color: '#64748b' }}>Volume:</span> <span style={{ color: '#f8fafc' }}>{Math.round(currentCandle.volume).toLocaleString()}</span></div>
                        </>
                    )}
                </div>

                {/* Contrôles */}
                <div style={{
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center',
                    padding: '6px 24px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155',
                    flexWrap: 'wrap',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                }}>
                    <button onClick={() => {
                        if (isPlaying) { setIsPlaying(false); clearInterval(animationRef.current); }
                        else { if (currentStep >= validatedData.length - 1) { setCurrentStep(0); setDisplayData([]); } setIsPlaying(true); }
                    }} style={{
                        padding: '4px 12px',
                        background: isPlaying ? '#ef4444' : '#22c55e',
                        border: 'none',
                        borderRadius: '6px',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}>
                        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                        {isPlaying ? 'Arrêter' : 'Play'}
                    </button>
                    <button onClick={() => { setIsPlaying(false); clearInterval(animationRef.current); setCurrentStep(0); setDisplayData([]); }} style={{
                        padding: '4px 10px', 
                        background: '#334155', 
                        border: 'none', 
                        borderRadius: '6px', 
                        color: 'white', 
                        cursor: 'pointer', 
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}>
                        <SkipBack size={12} /> Début
                    </button>
                    <button onClick={() => { setIsPlaying(false); clearInterval(animationRef.current); setCurrentStep(validatedData.length - 1); setDisplayData(validatedData); }} style={{
                        padding: '4px 10px', 
                        background: '#334155', 
                        border: 'none', 
                        borderRadius: '6px', 
                        color: 'white', 
                        cursor: 'pointer', 
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}>
                        <SkipForward size={12} /> Fin
                    </button>
                    
                    <input type="range" min="0" max={Math.max(0, validatedData.length - 1)} value={currentStep}
                        onChange={(e) => { const step = parseInt(e.target.value); setCurrentStep(step); setDisplayData(step === 0 ? [] : validatedData.slice(0, step + 1)); }}
                        style={{ flex: 1, background: '#334155', height: '4px', borderRadius: '2px', cursor: 'pointer' }} />
                    
                    <select value={playSpeed} onChange={(e) => setPlaySpeed(parseFloat(e.target.value))} style={{
                        padding: '4px 8px', 
                        background: '#1e293b', 
                        border: '1px solid #334155', 
                        borderRadius: '6px', 
                        color: 'white', 
                        fontSize: '11px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}>
                        <option value="0.5">0.5x</option>
                        <option value="1">1x</option>
                        <option value="2">2x</option>
                        <option value="4">4x</option>
                        <option value="8">8x</option>
                    </select>
                    <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
                        {currentStep + 1}/{validatedData.length || 0}
                    </span>
                </div>

                {/* ✅ BOUTONS INDICATEURS */}
                <div style={{
                    display: 'flex',
                    gap: '4px',
                    padding: '4px 24px',
                    background: '#0f172a',
                    borderBottom: '1px solid #334155',
                    flexWrap: 'wrap',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                }}>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, sma: !prev.sma }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.sma ? '#f59e0b' : '#334155',
                            color: showIndicators.sma ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.sma ? <Circle size={10} fill="#f59e0b" color="#f59e0b" /> : <Circle size={10} color="#94a3b8" />}
                        SMA 20
                    </button>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, ema: !prev.ema }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.ema ? '#06b6d4' : '#334155',
                            color: showIndicators.ema ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.ema ? <Circle size={10} fill="#06b6d4" color="#06b6d4" /> : <Circle size={10} color="#94a3b8" />}
                        EMA 12
                    </button>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, rsi: !prev.rsi }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.rsi ? '#8b5cf6' : '#334155',
                            color: showIndicators.rsi ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.rsi ? <Circle size={10} fill="#8b5cf6" color="#8b5cf6" /> : <Circle size={10} color="#94a3b8" />}
                        RSI 14
                    </button>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, macd: !prev.macd }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.macd ? '#22c55e' : '#334155',
                            color: showIndicators.macd ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.macd ? <Circle size={10} fill="#22c55e" color="#22c55e" /> : <Circle size={10} color="#94a3b8" />}
                        MACD
                    </button>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, bollinger: !prev.bollinger }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.bollinger ? '#ec489a' : '#334155',
                            color: showIndicators.bollinger ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.bollinger ? <Circle size={10} fill="#ec489a" color="#ec489a" /> : <Circle size={10} color="#94a3b8" />}
                        Bollinger
                    </button>
                    <button 
                        onClick={() => setShowIndicators(prev => ({ ...prev, volume: !prev.volume }))} 
                        style={{
                            padding: '2px 10px', 
                            borderRadius: '4px', 
                            fontSize: '10px', 
                            fontWeight: 'bold',
                            background: showIndicators.volume ? '#3b82f6' : '#334155',
                            color: showIndicators.volume ? '#0f172a' : '#94a3b8',
                            border: 'none', 
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                        }}
                    >
                        {showIndicators.volume ? <BarChart3 size={10} color="#3b82f6" /> : <BarChart3 size={10} color="#94a3b8" />}
                        Volume
                    </button>
                </div>

                {/* Graphique */}
                <div style={{ flex: 1, padding: '8px 16px', background: '#0f172a', minHeight: 0 }}>
                    <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
                </div>

                {/* Légende */}
                <div style={{
                    padding: '4px 24px',
                    borderTop: '1px solid #334155',
                    background: '#0f172a',
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    fontSize: '10px',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Square size={12} color="#22c55e" fill="#22c55e" /> Haussier
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Square size={12} color="#ef4444" fill="#ef4444" /> Baissier
                    </span>
                    {showIndicators.sma && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <LineChart size={12} color="#f59e0b" /> SMA 20
                        </span>
                    )}
                    {showIndicators.ema && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <LineChart size={12} color="#06b6d4" /> EMA 12
                        </span>
                    )}
                    {showIndicators.rsi && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#8b5cf6' }}>
                            <Gauge size={12} color="#8b5cf6" /> RSI 14
                        </span>
                    )}
                    {showIndicators.macd && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Activity size={12} color="#22c55e" /> MACD
                        </span>
                    )}
                    {showIndicators.bollinger && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Box size={12} color="#ec489a" /> Bollinger
                        </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b' }}>
                        <Currency size={12} color="#64748b" /> {getCurrencyPair()}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CandleModal;