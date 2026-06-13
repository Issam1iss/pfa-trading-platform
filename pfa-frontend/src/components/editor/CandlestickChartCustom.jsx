// src/components/editor/CandlestickChartCustom.jsx
import React, { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

// Configuration des styles de bougies prédéfinis
const CANDLE_STYLES = {
    // Style TradingView classique
    TRADINGVIEW: {
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderUpColor: '#26a69a',
        borderDownColor: '#ef5350',
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350',
    },
    // Style pro (couleurs vives)
    PRO: {
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderUpColor: '#166534',
        borderDownColor: '#991b1b',
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
    },
    // Style Bloomberg
    BLOOMBERG: {
        upColor: '#00ff00',
        downColor: '#ff0000',
        borderUpColor: '#00ff00',
        borderDownColor: '#ff0000',
        wickUpColor: '#00ff00',
        wickDownColor: '#ff0000',
    },
    // Style sombre élégant
    DARK_ELECTRIC: {
        upColor: '#10b981',
        downColor: '#f43f5e',
        borderUpColor: '#10b981',
        borderDownColor: '#f43f5e',
        wickUpColor: '#10b981',
        wickDownColor: '#f43f5e',
    },
    // Style néon
    NEON: {
        upColor: '#00ff88',
        downColor: '#ff3366',
        borderUpColor: '#00ff88',
        borderDownColor: '#ff3366',
        wickUpColor: '#00ff88',
        wickDownColor: '#ff3366',
    },
};

const CandlestickChartCustom = ({ 
    data, 
    height = 500, 
    style = 'PRO',
    showVolume = true,
    showGrid = true,
    candleWidth = 0.7 // Largeur relative des bougies (0.3 à 0.9)
}) => {
    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        if (!chartContainerRef.current || !data || data.length === 0) return;

        // Nettoyage
        if (chartRef.current) {
            chartRef.current.remove();
            chartRef.current = null;
        }

        const chart = createChart(chartContainerRef.current, {
            width: chartContainerRef.current.clientWidth,
            height: height,
            layout: {
                background: { color: '#0f172a' },
                textColor: '#e2e8f0',
            },
            grid: {
                vertLines: { color: showGrid ? '#1e293b' : 'transparent' },
                horzLines: { color: showGrid ? '#1e293b' : 'transparent' },
            },
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
            },
        });

        // Sélectionner le style
        const selectedStyle = CANDLE_STYLES[style] || CANDLE_STYLES.PRO;
        
        const candlestickSeries = chart.addCandlestickSeries(selectedStyle);

        const formattedData = data.map((candle, i) => {
            let time;
            if (candle.timestamp) {
                const date = new Date(candle.timestamp);
                time = Math.floor(date.getTime() / 1000);
            } else {
                const baseDate = new Date(2024, 0, 1, 9, 0, 0);
                baseDate.setHours(baseDate.getHours() + i);
                time = Math.floor(baseDate.getTime() / 1000);
            }
            return {
                time,
                open: Number(candle.open),
                high: Number(candle.high),
                low: Number(candle.low),
                close: Number(candle.close),
            };
        });

        candlestickSeries.setData(formattedData);

        if (showVolume) {
            const volumeSeries = chart.addHistogramSeries({
                priceFormat: { type: 'volume' },
                priceScaleId: '',
                scaleMargins: { top: 0.8, bottom: 0 },
            });
            
            const volumeData = formattedData.map((candle, idx) => ({
                time: candle.time,
                value: Number(data[idx]?.volume) || 1000,
                color: candle.close >= candle.open ? selectedStyle.upColor : selectedStyle.downColor,
            }));
            volumeSeries.setData(volumeData);
        }

        chart.timeScale().fitContent();

        chartRef.current = chart;

        const handleResize = () => {
            if (chartRef.current && chartContainerRef.current) {
                chartRef.current.applyOptions({
                    width: chartContainerRef.current.clientWidth,
                });
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (chartRef.current) chartRef.current.remove();
        };
    }, [data, height, style, showVolume, showGrid]);

    return <div ref={chartContainerRef} style={{ width: '100%', height: `${height}px` }} />;
};

export default CandlestickChartCustom;