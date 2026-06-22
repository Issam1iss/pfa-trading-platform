// src/pages/HomePage.jsx
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
    const [stars, setStars] = useState([]);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isScrolledIntoView, setIsScrolledIntoView] = useState(false);
    const [showVideos, setShowVideos] = useState(false);
    
    const navigate = useNavigate();
    const videoSectionRef = useRef(null);
    const videoRefs = useRef([]);

    // ✅ VIDEOS LOCALES
    const tradingVideos = [
        {
            src: "/videos/trading-chart.mp4",
            title: " Analyse Technique",
            description: "Visualisez les tendances du marché en temps réel",
            textPosition: "left"
        },
        {
            src: "/videos/trader-analysis2.mp4",
            title: " Marchés Financiers",
            description: "Analysez les données et prenez des décisions éclairées",
            textPosition: "right"
        },
        
        {
            src: "/videos/algorithm-trading2.mp4",
            title: " Algorithmes",
            description: "Automatisez vos stratégies de trading",
            textPosition: "right"
        }
    ];

    // Génération des étoiles
    useEffect(() => {
        const generateStars = () => {
            const newStars = [];
            for (let i = 0; i < 150; i++) {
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

    // Suivi de la souris
    useEffect(() => {
        const handleMouseMove = (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            setMousePosition({ x, y });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    // Détection du scroll
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsScrolledIntoView(true);
                    setTimeout(() => setShowVideos(true), 300);
                }
            },
            { threshold: 0.1 }
        );

        if (videoSectionRef.current) {
            observer.observe(videoSectionRef.current);
        }

        return () => {
            if (videoSectionRef.current) observer.unobserve(videoSectionRef.current);
        };
    }, []);

    // Lecture automatique des vidéos
    useEffect(() => {
        if (showVideos) {
            videoRefs.current.forEach((video, index) => {
                if (video) {
                    setTimeout(() => {
                        video.play().catch(() => {});
                    }, index * 300);
                }
            });
        }
    }, [showVideos]);

    const handleButtonClick = () => {
        navigate('/login');
    };

    const scrollToVideos = () => {
        if (videoSectionRef.current) {
            videoSectionRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // --- STYLES ---
    const mainWrapperStyle = {
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollBehavior: 'smooth',
    };

    const backgroundStyle = {
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: '#0a0a1a',
        backgroundImage: `
            radial-gradient(ellipse at 30% 20%, rgba(76, 29, 149, 0.25) 0%, transparent 60%),
            radial-gradient(ellipse at 70% 80%, rgba(30, 27, 75, 0.3) 0%, transparent 60%),
            radial-gradient(ellipse at 50% 50%, rgba(15, 23, 42, 0.5) 0%, transparent 80%),
            linear-gradient(180deg, #0a0a1a 0%, #0f0a2a 40%, #1a0a2e 70%, #0a0a1a 100%)
        `,
        zIndex: -1,
    };

    const heroSectionStyle = {
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
    };

    const GlowRing = () => (
        <div style={{
            position: 'absolute', width: '600px', height: '600px', borderRadius: '50%',
            border: '1px solid rgba(76, 29, 149, 0.08)', top: '50%', left: '50%',
            transform: `translate(-50%, -50%) rotate(${mousePosition.x * 0.5}deg)`,
            animation: 'spin 40s linear infinite', pointerEvents: 'none', zIndex: 0,
        }}>
            <div style={{
                position: 'absolute', width: '8px', height: '8px', borderRadius: '50%',
                backgroundColor: '#7c3aed', top: '0', left: '50%', transform: 'translateX(-50%)',
                boxShadow: '0 0 30px rgba(124, 58, 237, 0.6)',
            }} />
        </div>
    );

    // ✅ CARACTÉRISTIQUES
    const features = [
        { icon: "🚀", title: "No-Code", desc: "Créez sans coder" },
        { icon: "📊", title: "Backtest", desc: "Testez en temps réel" },
        { icon: "🎯", title: "Précision", desc: "Optimisez vos gains" },
        { icon: "⚡", title: "Rapide", desc: "Exécution instantanée" }
    ];

    return (
        <div style={mainWrapperStyle}>
            {/* FOND SPATIAL FIXE */}
            <div style={backgroundStyle}>
                {stars.map((star) => (
                    <div
                        key={star.id}
                        style={{
                            position: 'absolute', left: `${star.x}%`, top: `${star.y}%`,
                            width: `${star.size}px`, height: `${star.size}px`, borderRadius: '50%',
                            backgroundColor: 'white', opacity: star.opacity,
                            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
                            boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,${star.opacity * 0.3})`,
                        }}
                    />
                ))}
            </div>

            {/* ═══════════════════════════════════════════════════ */}
            {/* SECTION HÉROS */}
            {/* ═══════════════════════════════════════════════════ */}
            <div style={heroSectionStyle}>
                <GlowRing />

                <div style={{
                    position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '800px',
                    transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`,
                    transition: 'transform 0.1s ease-out',
                }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '8px 24px',
                        borderRadius: '30px', background: 'rgba(76, 29, 149, 0.15)',
                        border: '1px solid rgba(76, 29, 149, 0.2)', backdropFilter: 'blur(10px)', marginBottom: '30px',
                    }}>
                        <span style={{
                            display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%',
                            backgroundColor: '#22c55e', animation: 'pulse 2s infinite',
                            boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
                        }} />
                        <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500', letterSpacing: '1px' }}>
                            Système en ligne • No-Code Trading
                        </span>
                    </div>

                    <h1 style={{
                        fontSize: '72px', fontWeight: '800', color: '#f8fafc', marginBottom: '12px',
                        fontFamily: 'Inter, system-ui, sans-serif', lineHeight: '1.1',
                        textShadow: '0 0 60px rgba(76, 29, 149, 0.2)', letterSpacing: '-2px',
                    }}>
                        <span style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            Hello
                        </span>
                        <span style={{ background: 'linear-gradient(135deg, #7c3aed, #60a5fa, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginLeft: '12px' }}>
                            Trader
                        </span>
                    </h1>

                    <p style={{ fontSize: '20px', color: '#94a3b8', marginBottom: '40px' }}>
                        No-Code Trading Strategy Builder
                    </p>

                    {/* FLÈCHE CLIQUABLE */}
                    <div 
                        onClick={scrollToVideos}
                        style={{ 
                            marginTop: '20px', 
                            animation: 'bounce 2s infinite', 
                            color: '#64748b', 
                            fontSize: '32px', 
                            cursor: 'pointer',
                            display: 'inline-block'
                        }}
                    >
                        ↓
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════ */}
            {/* SECTION VIDEOS */}
            {/* ═══════════════════════════════════════════════════ */}
            <div 
                ref={videoSectionRef}
                style={{
                    position: 'relative',
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 1,
                    padding: '20px 0',
                }}
            >
                {/* TITRE DE LA SECTION */}
                <div style={{
                    padding: '40px 20px 40px 20px',
                    textAlign: 'center',
                    opacity: isScrolledIntoView ? 1 : 0,
                    transform: isScrolledIntoView ? 'translateY(0)' : 'translateY(30px)',
                    transition: 'all 1s ease-out'
                }}>
                    <h2 style={{
                        fontSize: '48px', color: 'white', fontFamily: 'Inter, system-ui, sans-serif',
                    }}>
                        Analysez. <span style={{ color: '#06b6d4' }}>Testez.</span> <span style={{ color: '#22c55e' }}>Gagnez.</span>
                    </h2>
                    <p style={{ color: '#94a3b8', fontSize: '18px' }}>
                        Des outils puissants pour optimiser vos stratégies de trading
                    </p>
                </div>

                {/* ✅ VIDEOS */}
                {tradingVideos.map((video, index) => {
                    const isLeft = video.textPosition === 'left';
                    
                    return (
                        <div
                            key={index}
                            style={{
                                position: 'relative',
                                width: '85%',
                                maxWidth: '1200px',
                                height: '55vh',
                                minHeight: '350px',
                                margin: '40px auto',
                                borderRadius: '20px',
                                overflow: 'hidden',
                                opacity: isScrolledIntoView ? 1 : 0,
                                transform: isScrolledIntoView ? 'translateY(0) scale(1)' : 'translateY(50px) scale(0.97)',
                                transition: `all 1s cubic-bezier(0.17, 0.55, 0.55, 1) ${index * 0.15}s`,
                                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                                border: '1px solid rgba(255,255,255,0.05)',
                            }}
                        >
                            {/* VIDEO */}
                            <video
                                ref={el => videoRefs.current[index] = el}
                                src={video.src}
                                poster={video.poster}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    filter: showVideos ? 'grayscale(0%) brightness(1.05)' : 'grayscale(100%) brightness(0.3)',
                                    transition: 'all 1.5s ease-in-out',
                                }}
                                muted
                                loop
                                playsInline
                                controls={false}
                                onMouseEnter={(e) => {
                                    e.target.play();
                                }}
                                onMouseLeave={(e) => {
                                    e.target.pause();
                                }}
                            />

                            {/* OVERLAY DE TEXTE */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                bottom: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: isLeft ? 'flex-start' : 'flex-end',
                                padding: '40px 60px',
                                background: 'linear-gradient(90deg, rgba(0,0,0,0.4) 0%, transparent 100%)',
                                opacity: showVideos ? 1 : 0,
                                transition: `all 1s ease-out ${index * 0.15 + 0.5}s`,
                            }}>
                                <div style={{
                                    maxWidth: '400px',
                                    background: 'rgba(0, 0, 0, 0.6)',
                                    backdropFilter: 'blur(10px)',
                                    padding: '28px 36px',
                                    borderRadius: '16px',
                                    border: '1px solid rgba(255, 255, 255, 0.05)',
                                    textAlign: isLeft ? 'left' : 'right',
                                }}>
                                    <div style={{
                                        fontSize: '32px',
                                        fontWeight: '700',
                                        color: '#f8fafc',
                                        marginBottom: '10px',
                                        textShadow: '0 2px 20px rgba(0,0,0,0.5)',
                                    }}>
                                        {video.title}
                                    </div>
                                    <div style={{
                                        fontSize: '16px',
                                        color: '#cbd5e1',
                                        textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                                        lineHeight: '1.6',
                                    }}>
                                        {video.description}
                                    </div>
                                    <div style={{
                                        marginTop: '16px',
                                        width: '100%',
                                        height: '3px',
                                        background: 'rgba(255,255,255,0.1)',
                                        borderRadius: '2px',
                                        overflow: 'hidden',
                                    }}>
                                        <div style={{
                                            width: showVideos ? '100%' : '0%',
                                            height: '100%',
                                            background: 'linear-gradient(90deg, #4c1d95, #7c3aed, #06b6d4)',
                                            transition: `width 2s ease ${index * 0.3 + 0.5}s`,
                                            borderRadius: '2px',
                                        }} />
                                    </div>
                                </div>
                            </div>

                            {/* NUMÉRO D'ÉTAPE */}
                            <div style={{
                                position: 'absolute',
                                bottom: '20px',
                                right: isLeft ? '30px' : 'auto',
                                left: isLeft ? 'auto' : '30px',
                                zIndex: 3,
                                fontSize: '13px',
                                color: 'rgba(255,255,255,0.3)',
                                fontFamily: 'Inter, system-ui, sans-serif',
                                letterSpacing: '2px',
                                background: 'rgba(0,0,0,0.4)',
                                padding: '4px 14px',
                                borderRadius: '20px',
                                backdropFilter: 'blur(4px)',
                            }}>
                                {String(index + 1).padStart(2, '0')} / {String(tradingVideos.length).padStart(2, '0')}
                            </div>
                        </div>
                    );
                })}

                {/* ✅ FEATURES */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '16px',
                    maxWidth: '900px',
                    width: '100%',
                    margin: '40px auto',
                    padding: '0 20px',
                }}>
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            style={{
                                background: 'rgba(255, 255, 255, 0.03)',
                                borderRadius: '16px',
                                padding: '20px',
                                textAlign: 'center',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                opacity: isScrolledIntoView ? 1 : 0,
                                transform: isScrolledIntoView ? 'translateY(0)' : 'translateY(30px)',
                                transition: `all 0.8s ease-out ${0.8 + index * 0.1}s`,
                            }}
                        >
                            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{feature.icon}</div>
                            <h3 style={{ color: '#f8fafc', fontSize: '16px', marginBottom: '4px' }}>{feature.title}</h3>
                            <p style={{ color: '#64748b', fontSize: '13px' }}>{feature.desc}</p>
                        </div>
                    ))}
                </div>

                {/* ✅ BOUTON AU-DESSUS DU BLOC VERSION */}
                <div style={{
                    textAlign: 'center',
                    padding: '40px 20px 20px 20px',
                    opacity: isScrolledIntoView ? 1 : 0,
                    transform: isScrolledIntoView ? 'translateY(0)' : 'translateY(30px)',
                    transition: 'all 0.8s ease-out 1.1s',
                }}>
                    <button
                        onClick={handleButtonClick}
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
                         Êtes-vous prêt pour l'aventure ?
                    </button>
                </div>

                {/* ✅ BLOC VERSION (après le bouton) */}
                <div style={{
                    padding: '20px 32px',
                    margin: '0 auto 40px auto',
                    borderRadius: '12px',
                    border: '1px solid rgba(100, 100, 255, 0.1)',
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(10px)',
                    opacity: isScrolledIntoView ? 1 : 0,
                    transform: isScrolledIntoView ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'all 0.8s ease-out 1.3s',
                    textAlign: 'center',
                }}>
                    <span style={{ 
                        fontSize: '16px', 
                        color: '#64748b', 
                        letterSpacing: '1px',
                        fontFamily: 'Inter, system-ui, sans-serif',
                    }}>
                        ✦ v2.0 • Backtest Engine ✦
                    </span>
                </div>
            </div>

            {/* STYLES CSS */}
            <style>
                {`
                    @keyframes twinkle { 0%, 100% { opacity: 0.2; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
                    @keyframes spin { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
                    @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(0.8); } }
                    @keyframes bounce { 0%, 20%, 50%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-15px); } 60% { transform: translateY(-7px); } }
                    
                    div::-webkit-scrollbar { width: 8px; }
                    div::-webkit-scrollbar-track { background: transparent; }
                    div::-webkit-scrollbar-thumb { background: rgba(124, 58, 237, 0.3); border-radius: 10px; }
                    
                    * {
                        scroll-behavior: smooth;
                    }
                `}
            </style>
        </div>
    );
};

export default HomePage;