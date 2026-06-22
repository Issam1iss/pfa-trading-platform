// src/components/editor/Toolbar.jsx
import React, { useState, useEffect } from 'react';
import { 
    Settings, 
    CandlestickChart,
    Circle,
    Sparkles
} from 'lucide-react';

const Toolbar = ({ 
    onShowCandles,
    onConfigurer,
    candleData,
    baseCurrency = 'EUR',
    targetCurrency = 'USD',
    isSidebarExpanded = true
}) => {
    const [stars, setStars] = useState([]);

    useEffect(() => {
        const generateStars = () => {
            const newStars = [];
            for (let i = 0; i < 80; i++) {
                newStars.push({
                    id: i,
                    x: Math.random() * 100,
                    y: Math.random() * 100,
                    size: Math.random() * 2 + 1,
                    opacity: Math.random() * 0.8 + 0.2,
                    duration: Math.random() * 3 + 2,
                    delay: Math.random() * 5,
                });
            }
            setStars(newStars);
        };
        generateStars();
    }, []);

    const toolbarStyle = {
        padding: '8px 24px',
        backgroundColor: '#0c0e1a',
        backgroundImage: `
            radial-gradient(ellipse at 20% 50%, rgba(30, 27, 75, 0.4) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 50%, rgba(30, 27, 75, 0.3) 0%, transparent 60%),
            linear-gradient(180deg, #0c0e1a 0%, #1a1a2e 50%, #16213e 100%)
        `,
        borderBottom: '1px solid rgba(100, 100, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        minHeight: '56px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        marginLeft: isSidebarExpanded ? '0' : '-220px',
        width: isSidebarExpanded ? 'auto' : 'calc(100% + 220px)',
        paddingLeft: isSidebarExpanded ? '24px' : '44px',
    };

    const starsContainerStyle = {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 0,
    };

    const ToolButton = ({ onClick, icon: Icon, label, color = '#60a5fa', disabled = false }) => (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                padding: '8px 18px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '10px',
                color: '#e2e8f0',
                cursor: disabled ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                opacity: disabled ? 0.4 : 1,
                whiteSpace: 'nowrap',
                position: 'relative',
                zIndex: 1,
                backdropFilter: 'blur(4px)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
            }}
            onMouseEnter={(e) => {
                if (!disabled) {
                    e.currentTarget.style.backgroundColor = `${color}25`;
                    e.currentTarget.style.borderColor = color;
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = `0 4px 25px ${color}30`;
                }
            }}
            onMouseLeave={(e) => {
                if (!disabled) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
                }
            }}
        >
            {Icon && <Icon size={16} />}
            {label}
        </button>
    );

    const StatusBadge = ({ label, color = '#22c55e' }) => (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 14px',
            backgroundColor: `${color}15`,
            borderRadius: '20px',
            border: `1px solid ${color}30`,
            position: 'relative',
            zIndex: 1,
            backdropFilter: 'blur(4px)',
        }}>
            <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: color,
                animation: 'pulse 2s infinite',
                boxShadow: `0 0 10px ${color}`,
            }} />
            <span style={{ fontSize: '11px', color: '#e2e8f0' }}>{label}</span>
        </div>
    );

    return (
        <div style={toolbarStyle}>
            {/* STARS DE FOND */}
            <div style={starsContainerStyle}>
                {stars.map((star) => (
                    <div
                        key={star.id}
                        style={{
                            position: 'absolute',
                            left: `${star.x}%`,
                            top: `${star.y}%`,
                            width: `${star.size}px`,
                            height: `${star.size}px`,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            opacity: star.opacity,
                            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
                            boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,0.3)`,
                        }}
                    />
                ))}
                <div style={{
                    position: 'absolute',
                    top: '15%',
                    right: '25%',
                    width: '80px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                    transform: 'rotate(-45deg)',
                    animation: 'shooting 5s infinite',
                    animationDelay: '2s',
                    opacity: 0,
                    zIndex: 0,
                }} />
                <div style={{
                    position: 'absolute',
                    top: '40%',
                    right: '10%',
                    width: '60px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                    transform: 'rotate(-30deg)',
                    animation: 'shooting 6s infinite',
                    animationDelay: '4s',
                    opacity: 0,
                    zIndex: 0,
                }} />
            </div>

            {/* ✅ GAUCHE - Simplifié (sans nom ni paire) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative', zIndex: 1 }}>
                <StatusBadge label="Prêt" color="#22c55e" />
                <span style={{ 
                    fontSize: '12px', 
                    color: '#64748b',
                    display: isSidebarExpanded ? 'block' : 'none'
                }}>
                    {isSidebarExpanded ? 'Canvas de stratégie' : ''}
                </span>
            </div>

            {/* ✅ DROITE - Boutons Configurer et Bougies */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <ToolButton
                    onClick={onConfigurer}
                    icon={Settings}
                    label="Configurer"
                    color="#f59e0b"
                />
                
                <ToolButton
                    onClick={onShowCandles}
                    icon={CandlestickChart}
                    label="Voir bougies"
                    color="#06b6d4"
                    disabled={!candleData?.length}
                />
            </div>

            {/* STYLES CSS */}
            <style>
                {`
                    @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.3; }
                    }
                    
                    @keyframes twinkle {
                        0%, 100% { opacity: 0.2; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                    
                    @keyframes shooting {
                        0% { transform: rotate(-45deg) translateX(0); opacity: 0; }
                        10% { opacity: 1; }
                        90% { opacity: 1; }
                        100% { transform: rotate(-45deg) translateX(-200px); opacity: 0; }
                    }
                `}
            </style>
        </div>
    );
};

export default Toolbar;