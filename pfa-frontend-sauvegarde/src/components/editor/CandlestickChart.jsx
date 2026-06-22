// src/components/editor/CandlestickChart.jsx
import React, { useEffect, useRef, useState } from 'react';
import { createChart, CrosshairMode } from 'lightweight-charts';

const CandlestickChart = ({ 
    data, 
    height = 500, 
    baseCurrency = 'EUR', 
    targetCurrency = 'USD',
    showVolume = false 
}) => {
    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);
    const [chartError, setChartError] = useState(null);

    useEffect(() => {
        if (!chartContainerRef.current || !data || data.length === 0) {
            console.log("Pas de données pour le graphique");
            return;
        }

        if (chartRef.current) {
            try {
                chartRef.current.remove();
            } catch(e) {}
            chartRef.current = null;
        }

        const container = chartContainerRef.current;
        const width = container.clientWidth;
        
        if (width <= 0) return;

        try {
            const chart = createChart(container, {
                width: width,
                height: height,
                layout: {
                    background: { color: '#0f172a' },
                    textColor: '#e2e8f0',
                    fontSize: 11,
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                },
                grid: {
                    vertLines: { 
                        color: '#1e293b',
                        style: 1,
                        visible: true,
                    },
                    horzLines: { 
                        color: '#1e293b',
                        style: 1,
                        visible: true,
                    },
                },
                crosshair: {
                    mode: CrosshairMode.Normal,
                    vertLine: {
                        color: '#3b82f6',
                        width: 1,
                        style: 2,
                        visible: true,
                        labelVisible: true,
                    },
                    horzLine: {
                        color: '#3b82f6',
                        width: 1,
                        style: 2,
                        visible: true,
                        labelVisible: true,
                    },
                },
                rightPriceScale: {
                    borderColor: '#334155',
                    borderVisible: true,
                    scaleMargins: {
                        top: 0.05,
                        bottom: 0.05,
                    },
                    entireTextOnly: true,
                    visible: true,
                    autoScale: true,
                },
                leftPriceScale: {
                    visible: false,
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
                    fixLeftEdge: true,
                    fixRightEdge: true,
                    minBarSpacing: 6,
                    barSpacing: 10,
                },
                handleScroll: {
                    mouseWheel: true,
                    pressedMouseMove: true,
                    horzTouchDrag: true,
                    vertTouchDrag: true,
                },
                handleScale: {
                    axisPressedMouseMove: true,
                    mouseWheel: true,
                    pinch: true,
                },
            });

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
                wickWidth: 1,
            });

            const formattedData = data.map((candle, index) => {
                let time;
                if (candle.timestamp) {
                    const date = new Date(candle.timestamp);
                    time = Math.floor(date.getTime() / 1000);
                    if (isNaN(time)) {
                        const baseDate = new Date(2024, 0, 1, 0, 0, 0);
                        baseDate.setDate(baseDate.getDate() + index);
                        time = Math.floor(baseDate.getTime() / 1000);
                    }
                } else {
                    const baseDate = new Date(2024, 0, 1, 0, 0, 0);
                    baseDate.setDate(baseDate.getDate() + index);
                    time = Math.floor(baseDate.getTime() / 1000);
                }
                
                return {
                    time: time,
                    open: Number(candle.open),
                    high: Number(candle.high),
                    low: Number(candle.low),
                    close: Number(candle.close),
                };
            });

            candlestickSeries.setData(formattedData);

            // Moyennes mobiles
            const smaConfigs = [
                { period: 7, color: '#f59e0b', width: 1, title: 'SMA 7' },
                { period: 20, color: '#06b6d4', width: 2, title: 'SMA 20' },
                { period: 50, color: '#8b5cf6', width: 1, title: 'SMA 50' },
            ];

            smaConfigs.forEach(config => {
                if (config.period < formattedData.length) {
                    const smaData = [];
                    for (let i = 0; i < formattedData.length; i++) {
                        if (i < config.period - 1) {
                            smaData.push({ time: formattedData[i].time, value: null });
                        } else {
                            let sum = 0;
                            for (let j = i - config.period + 1; j <= i; j++) {
                                sum += formattedData[j].close;
                            }
                            smaData.push({ time: formattedData[i].time, value: sum / config.period });
                        }
                    }
                    
                    const lineSeries = chart.addLineSeries({
                        color: config.color,
                        lineWidth: config.width,
                        lineStyle: 0,
                        crosshairMarkerVisible: config.width === 2,
                        crosshairMarkerRadius: 3,
                        lastValueVisible: true,
                        priceLineVisible: false,
                        title: config.title,
                    });
                    lineSeries.setData(smaData.filter(d => d.value !== null));
                }
            });

            // ✅ PRIX ACTUEL - Utiliser addPriceLine CORRECTEMENT
            const lastPrice = formattedData[formattedData.length - 1].close;
            const firstPrice = formattedData[0].close;
            const priceChange = ((lastPrice - firstPrice) / firstPrice) * 100;
            
            // ✅ Méthode 1 : Utiliser addPriceLine si disponible
            try {
                chart.addPriceLine({
                    price: lastPrice,
                    color: priceChange >= 0 ? '#22c55e' : '#ef4444',
                    lineWidth: 1,
                    lineStyle: 2,
                    axisLabelVisible: true,
                    title: `${targetCurrency} ${lastPrice.toFixed(5)} (${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%)`,
                });
            } catch (e) {
                // ✅ Méthode 2 : Alternative - utiliser une ligne custom
                console.log("addPriceLine non disponible, utilisation d'une ligne custom");
                const customLine = chart.addLineSeries({
                    color: priceChange >= 0 ? '#22c55e' : '#ef4444',
                    lineWidth: 1,
                    lineStyle: 2,
                    priceLineVisible: true,
                    lastValueVisible: true,
                    title: `${targetCurrency} ${lastPrice.toFixed(5)} (${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%)`,
                });
                const lineData = formattedData.map(d => ({
                    time: d.time,
                    value: lastPrice
                }));
                customLine.setData(lineData);
            }

            chart.timeScale().fitContent();
            chartRef.current = chart;

            const handleResize = () => {
                if (chartRef.current && chartContainerRef.current) {
                    const newWidth = chartContainerRef.current.clientWidth;
                    if (newWidth > 0) {
                        chartRef.current.applyOptions({
                            width: newWidth,
                        });
                        chartRef.current.timeScale().fitContent();
                    }
                }
            };

            window.addEventListener('resize', handleResize);
            
            return () => {
                window.removeEventListener('resize', handleResize);
                if (chartRef.current) {
                    try {
                        chartRef.current.remove();
                    } catch(e) {}
                    chartRef.current = null;
                }
            };

        } catch (error) {
            console.error("Erreur création graphique:", error);
            setChartError(error.message);
        }
    }, [data, height, baseCurrency, targetCurrency, showVolume]);

    if (chartError) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100%',
                color: '#ef4444',
                padding: '20px',
                textAlign: 'center'
            }}>
                <div>
                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>⚠️ Erreur de chargement</p>
                    <p style={{ fontSize: '14px', color: '#94a3b8' }}>{chartError}</p>
                    <p style={{ fontSize: '12px', color: '#64748b', marginTop: '10px' }}>
                        Vérifiez que lightweight-charts est installé :<br/>
                        <code style={{ background: '#1e293b', padding: '2px 8px', borderRadius: '4px' }}>
                            npm install lightweight-charts
                        </code>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ 
            width: '100%', 
            position: 'relative', 
            minHeight: `${height}px`,
            background: '#0f172a', 
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}>
            <div 
                ref={chartContainerRef} 
                style={{ 
                    width: '100%', 
                    height: `${height}px`,
                    minWidth: '300px',
                    minHeight: `${height}px`
                }} 
            />
            {(!data || data.length === 0) && (
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    color: '#64748b',
                    textAlign: 'center'
                }}>
                    <p>Chargement des données...</p>
                </div>
            )}
        </div>
    );
};

export default CandlestickChart;