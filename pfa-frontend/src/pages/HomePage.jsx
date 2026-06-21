// src/pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';  // ← AJOUTER

const HomePage = () => {  // ← SUPPRIMER onEnterWorkspace
    const [stars, setStars] = useState([]);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const navigate = useNavigate();  // ← AJOUTER

    // Génération des étoiles
    useEffect(() => {
        const generateStars = () => {
            const newStars = [];
            for (let i = 0; i < 120; i++) {
                newStars.push({
                    id: i,
                    x: Math.random() * 100,
                    y: Math.random() * 100,
                    size: Math.random() * 2.5 + 0.5,
                    opacity: Math.random() * 0.8 + 0.2,
                    duration: Math.random() * 4 + 2,
                    delay: Math.random() * 6,
                });
            }
            setStars(newStars);
        };
        generateStars();
    }, []);

    // Suivi de la souris pour l'effet de parallaxe
    useEffect(() => {
        const handleMouseMove = (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            setMousePosition({ x, y });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const containerStyle = {
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0a0a1a',
        backgroundImage: `
            radial-gradient(ellipse at 30% 20%, rgba(76, 29, 149, 0.25) 0%, transparent 60%),
            radial-gradient(ellipse at 70% 80%, rgba(30, 27, 75, 0.3) 0%, transparent 60%),
            radial-gradient(ellipse at 50% 50%, rgba(15, 23, 42, 0.5) 0%, transparent 80%),
            linear-gradient(180deg, #0a0a1a 0%, #0f0a2a 40%, #1a0a2e 70%, #0a0a1a 100%)
        `,
        overflow: 'hidden',
        padding: '20px',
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

    // ANNEAU LUMINEUX ORBITAL
    const GlowRing = () => (
        <div style={{
            position: 'absolute',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            border: '1px solid rgba(76, 29, 149, 0.08)',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) rotate(${mousePosition.x * 0.5}deg)`,
            animation: 'spin 40s linear infinite',
            pointerEvents: 'none',
            zIndex: 0,
        }}>
            <div style={{
                position: 'absolute',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#7c3aed',
                top: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                boxShadow: '0 0 30px rgba(124, 58, 237, 0.6)',
            }} />
            <div style={{
                position: 'absolute',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#06b6d4',
                bottom: '0',
                left: '30%',
                boxShadow: '0 0 20px rgba(6, 182, 212, 0.4)',
            }} />
            <div style={{
                position: 'absolute',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#f59e0b',
                right: '10%',
                top: '40%',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
            }} />
        </div>
    );

    // DEUXIÈME ANNEAU
    const GlowRing2 = () => (
        <div style={{
            position: 'absolute',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            border: '1px solid rgba(6, 182, 212, 0.05)',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) rotate(${-mousePosition.x * 0.3}deg)`,
            animation: 'spin 30s linear infinite reverse',
            pointerEvents: 'none',
            zIndex: 0,
        }}>
            <div style={{
                position: 'absolute',
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: '#60a5fa',
                right: '0',
                top: '40%',
                boxShadow: '0 0 15px rgba(96, 165, 250, 0.4)',
            }} />
        </div>
    );

    return (
        <div style={containerStyle}>
            {/* ÉTOILES */}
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
                            boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,${star.opacity * 0.3})`,
                        }}
                    />
                ))}
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    right: '20%',
                    width: '120px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)',
                    transform: 'rotate(-35deg)',
                    animation: 'shooting 5s infinite',
                    animationDelay: '2s',
                    opacity: 0,
                    zIndex: 0,
                }} />
                <div style={{
                    position: 'absolute',
                    top: '30%',
                    right: '50%',
                    width: '80px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                    transform: 'rotate(-50deg)',
                    animation: 'shooting 7s infinite',
                    animationDelay: '4s',
                    opacity: 0,
                    zIndex: 0,
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '20%',
                    right: '30%',
                    width: '100px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)',
                    transform: 'rotate(-25deg)',
                    animation: 'shooting 6s infinite',
                    animationDelay: '6s',
                    opacity: 0,
                    zIndex: 0,
                }} />
            </div>

            {/* ANNEAUX ORBITAUX */}
            <GlowRing />
            <GlowRing2 />

            {/* CONTENU PRINCIPAL */}
            <div style={{
                position: 'relative',
                zIndex: 1,
                textAlign: 'center',
                maxWidth: '800px',
                transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`,
                transition: 'transform 0.1s ease-out',
            }}>
                {/* BADGE */}
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 24px',
                    borderRadius: '30px',
                    background: 'rgba(76, 29, 149, 0.15)',
                    border: '1px solid rgba(76, 29, 149, 0.2)',
                    backdropFilter: 'blur(10px)',
                    marginBottom: '30px',
                }}>
                    <span style={{
                        display: 'inline-block',
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#22c55e',
                        animation: 'pulse 2s infinite',
                        boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
                    }} />
                    <span style={{
                        fontSize: '12px',
                        color: '#94a3b8',
                        fontWeight: '500',
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                    }}>
                        Système en ligne • No-Code Trading
                    </span>
                </div>

                {/* TITRE PRINCIPAL */}
                <h1 style={{
                    fontSize: '72px',
                    fontWeight: '800',
                    color: '#f8fafc',
                    marginBottom: '12px',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    lineHeight: '1.1',
                    textShadow: '0 0 60px rgba(76, 29, 149, 0.2)',
                    letterSpacing: '-2px',
                }}>
                    <span style={{
                        background: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        Hello
                    </span>
                    <span style={{
                        background: 'linear-gradient(135deg, #7c3aed, #60a5fa, #06b6d4)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginLeft: '12px',
                    }}>
                        Trader
                    </span>
                </h1>

                {/* SOUS-TITRE */}
                <p style={{
                    fontSize: '20px',
                    color: '#94a3b8',
                    marginBottom: '40px',
                    fontWeight: '400',
                    letterSpacing: '0.5px',
                    maxWidth: '600px',
                    marginLeft: 'auto',
                    marginRight: 'auto',
                }}>
                    No-Code Trading Strategy Builder
                </p>

                {/* ✅ BOUTON VERS L'ESPACE DE TRAVAIL AVEC NAVIGATE */}
                <button
                    onClick={() => navigate('/workspace')}
                    style={{
                        position: 'relative',
                        padding: '16px 48px',
                        background: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
                        border: 'none',
                        borderRadius: '16px',
                        color: 'white',
                        fontSize: '18px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxShadow: '0 4px 40px rgba(76, 29, 149, 0.4)',
                        transition: 'all 0.4s ease',
                        overflow: 'hidden',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
                        e.currentTarget.style.boxShadow = '0 8px 60px rgba(76, 29, 149, 0.6)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)';
                        e.currentTarget.style.boxShadow = '0 4px 40px rgba(76, 29, 149, 0.4)';
                    }}
                >
                    <span style={{
                        position: 'absolute',
                        top: '-50%',
                        left: '-50%',
                        width: '200%',
                        height: '200%',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%)',
                        transform: 'scale(0)',
                        transition: 'transform 0.6s ease',
                        pointerEvents: 'none',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(0)';
                    }} />
                    
                    <span style={{ fontSize: '20px' }}>🚀</span>
                    Entrer dans l'espace de travail
                    <span style={{
                        fontSize: '14px',
                        opacity: 0.6,
                    }}>
                        →
                    </span>
                </button>

                {/* STATS EN BAS */}
                <div style={{
                    display: 'flex',
                    gap: '40px',
                    justifyContent: 'center',
                    marginTop: '60px',
                    flexWrap: 'wrap',
                }}>
                    <div style={{
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.03)',
                        backdropFilter: 'blur(4px)',
                    }}>
                        <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#60a5fa' }}>160+</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Devises supportées</div>
                    </div>
                    <div style={{
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.03)',
                        backdropFilter: 'blur(4px)',
                    }}>
                        <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#22c55e' }}>25+</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Années d'historique</div>
                    </div>
                    <div style={{
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.03)',
                        backdropFilter: 'blur(4px)',
                    }}>
                        <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#8b5cf6' }}>5+</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Indicateurs techniques</div>
                    </div>
                </div>

                {/* VERSION */}
                <div style={{
                    marginTop: '40px',
                    fontSize: '11px',
                    color: '#334155',
                    letterSpacing: '1px',
                }}>
                    ✦ v2.0 • Backtest Engine ✦
                </div>
            </div>

            {/* STYLES CSS */}
            <style>
                {`
                    @keyframes twinkle {
                        0%, 100% { opacity: 0.2; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                    
                    @keyframes shooting {
                        0% { transform: rotate(-35deg) translateX(0); opacity: 0; }
                        10% { opacity: 1; }
                        90% { opacity: 1; }
                        100% { transform: rotate(-35deg) translateX(-300px); opacity: 0; }
                    }
                    
                    @keyframes pulse {
                        0%, 100% { opacity: 1; transform: scale(1); }
                        50% { opacity: 0.3; transform: scale(0.8); }
                    }
                    
                    @keyframes spin {
                        from { transform: translate(-50%, -50%) rotate(0deg); }
                        to { transform: translate(-50%, -50%) rotate(360deg); }
                    }
                `}
            </style>
        </div>
    );
};

export default HomePage;