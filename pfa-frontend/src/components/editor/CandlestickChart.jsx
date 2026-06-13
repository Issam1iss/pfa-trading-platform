// src/components/editor/CandlestickChart.jsx
import React, { useEffect, useRef } from 'react';
import { createChart, CrosshairMode } from 'lightweight-charts';

const CandlestickChart = ({ data, height = 500, showVolume = true, showTrendLine = true }) => {
    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);

    useEffect(() => {
        console.log("=== CandlestickChart - Début ===");
        console.log("Données reçues:", data?.length);
        
        if (!chartContainerRef.current) {
            console.error("Container non trouvé");
            return;
        }
        
        if (!data || data.length === 0) {
            console.error("Aucune donnée");
            return;
        }

        const container = chartContainerRef.current;
        const width = container.clientWidth;
        const height_px = height;
        
        if (width <= 0 || height_px <= 0) {
            console.error("Dimensions invalides:", width, height_px);
            return;
        }

        // Nettoyer l'ancien graphique
        if (chartRef.current) {
            try {
                chartRef.current.remove();
            } catch(e) {}
            chartRef.current = null;
        }

        try {
            // Créer le graphique avec style amélioré
            const chart = createChart(container, {
                width: width,
                height: height_px,
                layout: {
                    background: { color: '#0f172a' },
                    textColor: '#e2e8f0',
                    fontSize: 12,
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
                },
                grid: {
                    vertLines: { 
                        color: '#1e293b',
                        style: 1, // Ligne continue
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
                        color: '#334155',
                        width: 1,
                        style: 2, // Pointillé
                        visible: true,
                        labelVisible: true,
                    },
                    horzLine: {
                        color: '#334155',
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
                        top: 0.1,
                        bottom: showVolume ? 0.25 : 0.1,
                    },
                    entireTextOnly: true,
                    visible: true,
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
                        return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:00`;
                    },
                    visible: true,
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

            console.log("Graphique créé avec succès");

            // Configuration améliorée des chandeliers
            const candlestickSeries = chart.addCandlestickSeries({
                // Couleurs principales
                upColor: '#22c55e',           // Vert pour haussier
                downColor: '#ef4444',         // Rouge pour baissier
                borderUpColor: '#22c55e',     // Bordure verte
                borderDownColor: '#ef4444',   // Bordure rouge
                wickUpColor: '#22c55e',       // Mèche verte
                wickDownColor: '#ef4444',     // Mèche rouge
                
                // Style supplémentaire
                borderVisible: true,
                borderSize: 1,
                wickVisible: true,
                
                // Optionnel : rendre les bougies plus épaisses
                // priceScaleId: 'right',
            });

            // Calcul des indicateurs pour les couleurs conditionnelles
            const bodySize = 0.7; // Taille du corps par rapport à la largeur
            const wickSize = 0.95; // Taille de la mèche
            
            // Formater les données
            const formattedData = data.map((candle, index) => {
                let time;
                if (candle.timestamp) {
                    const date = new Date(candle.timestamp);
                    time = Math.floor(date.getTime() / 1000);
                    if (isNaN(time)) {
                        const baseDate = new Date(2024, 0, 1, 0, 0, 0);
                        baseDate.setHours(baseDate.getHours() + index);
                        time = Math.floor(baseDate.getTime() / 1000);
                    }
                } else {
                    const baseDate = new Date(2024, 0, 1, 0, 0, 0);
                    baseDate.setHours(baseDate.getHours() + index);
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

            console.log("Données formatées:", formattedData.length);
            candlestickSeries.setData(formattedData);
            console.log("Bougies ajoutées avec style amélioré");

            // Ajouter les volumes avec style amélioré
            if (showVolume) {
                const volumeSeries = chart.addHistogramSeries({
                    color: '#3b82f6',
                    priceFormat: {
                        type: 'volume',
                    },
                    priceScaleId: '',
                    scaleMargins: {
                        top: 0.85,
                        bottom: 0,
                    },
                    // Style amélioré
                    thinBars: false,
                    // Couleur personnalisée selon haussier/baissier
                });

                const volumeData = formattedData.map((candle, idx) => ({
                    time: candle.time,
                    value: Number(data[idx]?.volume) || 1000,
                    color: candle.close >= candle.open ? '#22c55e' : '#ef4444',
                }));

                volumeSeries.setData(volumeData);
                console.log("Volumes ajoutés avec style amélioré");
            }

            // Ajouter la ligne de tendance avec style amélioré
            if (showTrendLine) {
                // Calculer la moyenne mobile simple (SMA 20) pour lisser la ligne
                const smaPeriod = Math.min(20, Math.floor(formattedData.length / 3));
                const smaData = [];
                
                for (let i = 0; i < formattedData.length; i++) {
                    if (i < smaPeriod - 1) {
                        smaData.push({
                            time: formattedData[i].time,
                            value: formattedData[i].close,
                        });
                    } else {
                        let sum = 0;
                        for (let j = i - smaPeriod + 1; j <= i; j++) {
                            sum += formattedData[j].close;
                        }
                        smaData.push({
                            time: formattedData[i].time,
                            value: sum / smaPeriod,
                        });
                    }
                }
                
                const lineSeries = chart.addLineSeries({
                    color: '#f59e0b',
                    lineWidth: 2,
                    lineStyle: 0, // 0 = solide, 1 = pointillé, 2 = tirets
                    crosshairMarkerVisible: true,
                    crosshairMarkerRadius: 4,
                    crosshairMarkerBorderColor: '#f59e0b',
                    crosshairMarkerBackgroundColor: '#0f172a',
                    lastValueVisible: true,
                    priceLineVisible: true,
                    priceLineWidth: 1,
                    priceLineColor: '#f59e0b',
                    priceLineStyle: 2,
                });
                lineSeries.setData(smaData);
                console.log("Ligne de tendance SMA ajoutée");
            }

            // Ajouter une grille de prix horizontale améliorée
            const priceLineCount = 8;
            const priceMin = Math.min(...formattedData.map(d => d.low));
            const priceMax = Math.max(...formattedData.map(d => d.high));
            const priceStep = (priceMax - priceMin) / priceLineCount;
            
            for (let i = 0; i <= priceLineCount; i++) {
                const price = priceMin + i * priceStep;
                chart.addPriceLine({
                    price: price,
                    color: '#1e293b',
                    lineWidth: 1,
                    lineStyle: 1, // Pointillé
                    axisLabelVisible: true,
                    title: price.toFixed(5),
                });
            }

            // Ajuster la vue
            chart.timeScale().fitContent();

            chartRef.current = chart;

            // Gérer le redimensionnement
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
            
            console.log("=== Graphique chargé avec succès ===");
            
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
            console.error("Erreur détaillée:", error);
        }
    }, [data, height, showVolume, showTrendLine]);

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