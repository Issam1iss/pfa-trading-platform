// src/components/editor/Sidebar.jsx
import React, { useState, useEffect, useRef } from 'react';

const Sidebar = ({ 
    onAddNode, 
    onDelete, 
    onClear, 
    onExport, 
    onImport, 
    onRunBacktest, 
    isLoading, 
    selectedNode,
    onToggleSidebar 
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const fileInputRef = useRef(null);

    // STARS GÉNÉRÉES ALÉATOIREMENT
    const [stars, setStars] = useState([]);

    useEffect(() => {
        const generateStars = () => {
            const newStars = [];
            for (let i = 0; i < 60; i++) {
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

    // NOTIFIER LE PARENT DU CHANGEMENT
    const toggleSidebar = () => {
        const newState = !isExpanded;
        setIsExpanded(newState);
        if (onToggleSidebar) {
            onToggleSidebar(newState);
        }
    };

    // FONCTION POUR OUVRIR LE SELECTEUR DE FICHIER
    const handleImportClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // STYLE SIDEBAR AVEC CIEL ÉTOILÉ
    const sidebarContainerStyle = {
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: isExpanded ? '280px' : '60px',
        backgroundColor: '#0c0e1a',
        backgroundImage: `
            radial-gradient(ellipse at 20% 50%, rgba(30, 27, 75, 0.4) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 50%, rgba(30, 27, 75, 0.3) 0%, transparent 60%),
            linear-gradient(180deg, #0c0e1a 0%, #1a1a2e 50%, #16213e 100%)
        `,
        borderRight: '1px solid rgba(100, 100, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 100,
        overflow: 'hidden',
        boxShadow: '4px 0 30px rgba(0, 0, 0, 0.5)',
    };

    // STARS CONTAINER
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

    // LOGO STYLE
    const logoStyle = {
        padding: '16px 20px',
        borderBottom: '1px solid rgba(100, 100, 255, 0.08)',
        background: 'rgba(0, 0, 0, 0.2)',
        position: 'relative',
        zIndex: 1,
        backdropFilter: 'blur(4px)',
    };

    // SECTION TITLE STYLE
    const sectionTitleStyle = {
        color: '#64748b',
        fontSize: '10px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '1.2px',
        padding: '12px 20px 8px 20px',
        marginTop: '8px',
        position: 'relative',
        zIndex: 1,
    };

    // BOUTON SIDEBAR
    const SidebarButton = ({ onClick, icon, label, color = '#60a5fa', disabled = false, title = '' }) => (
        <button
            onClick={onClick}
            disabled={disabled}
            title={title || label}
            style={{
                width: isExpanded ? '100%' : '40px',
                padding: isExpanded ? '8px 14px' : '8px',
                marginBottom: '4px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                borderRadius: '10px',
                color: disabled ? '#334155' : '#e2e8f0',
                cursor: disabled ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: isExpanded ? 'flex-start' : 'center',
                gap: isExpanded ? '12px' : '0',
                transition: 'all 0.3s ease',
                fontSize: '13px',
                fontWeight: '500',
                position: 'relative',
                zIndex: 1,
                backdropFilter: 'blur(4px)',
            }}
            onMouseEnter={(e) => {
                if (!disabled) {
                    e.currentTarget.style.backgroundColor = `${color}25`;
                    e.currentTarget.style.borderColor = color;
                    e.currentTarget.style.boxShadow = `0 0 30px ${color}20`;
                    if (isExpanded) e.currentTarget.style.transform = 'translateX(4px)';
                }
            }}
            onMouseLeave={(e) => {
                if (!disabled) {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.transform = 'translateX(0)';
                }
            }}
        >
            <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                flexShrink: 0,
                backgroundColor: disabled ? 'transparent' : `${color}15`,
                color: disabled ? '#334155' : color,
            }}>
                {icon}
            </div>
            {isExpanded && <span>{label}</span>}
        </button>
    );

    // SÉPARATEUR LUMINEUX
    const Divider = () => (
        <div style={{
            height: '1px',
            margin: '8px 16px',
            background: 'linear-gradient(90deg, transparent, rgba(100, 100, 255, 0.15), transparent)',
            position: 'relative',
            zIndex: 1,
        }} />
    );

    return (
        <div style={sidebarContainerStyle}>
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
                {/* Étoile filante */}
                <div style={{
                    position: 'absolute',
                    top: '20%',
                    right: '20%',
                    width: '60px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                    transform: 'rotate(-45deg)',
                    animation: 'shooting 5s infinite',
                    animationDelay: '3s',
                    opacity: 0,
                    zIndex: 0,
                }} />
            </div>

            {/* ✅ BOUTON TOGGLE - EN HAUT ET TRÈS VISIBLE */}
            <div style={{
                position: 'relative',
                zIndex: 101,
                padding: '12px 0 4px 0',
                display: 'flex',
                justifyContent: 'center',
                borderBottom: '1px solid rgba(100, 100, 255, 0.08)',
                background: 'rgba(0, 0, 0, 0.15)',
            }}>
                <button
                    onClick={toggleSidebar}
                    style={{
                        width: isExpanded ? '80%' : '40px',
                        height: '40px',
                        borderRadius: '12px',
                        backgroundColor: '#1a1a2e',
                        border: '2px solid rgba(124, 58, 237, 0.4)',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: isExpanded ? '12px' : '0',
                        fontSize: isExpanded ? '14px' : '16px',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 0 30px rgba(76, 29, 149, 0.15), inset 0 0 30px rgba(76, 29, 149, 0.05)',
                        backdropFilter: 'blur(8px)',
                        background: 'linear-gradient(135deg, #1a1a2e 0%, #2d2b55 100%)',
                        padding: isExpanded ? '0 16px' : '0',
                        margin: '0 auto',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2d2b55';
                        e.currentTarget.style.borderColor = '#7c3aed';
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.boxShadow = '0 0 50px rgba(76, 29, 149, 0.4), inset 0 0 30px rgba(76, 29, 149, 0.1)';
                        e.currentTarget.style.transform = 'scale(1.03)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#1a1a2e';
                        e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.4)';
                        e.currentTarget.style.color = '#94a3b8';
                        e.currentTarget.style.boxShadow = '0 0 30px rgba(76, 29, 149, 0.15), inset 0 0 30px rgba(76, 29, 149, 0.05)';
                        e.currentTarget.style.transform = 'scale(1)';
                    }}
                    title={isExpanded ? "Réduire la sidebar" : "Agrandir la sidebar"}
                >
                    <span style={{
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                    }}>
                        {isExpanded ? '◀' : '▶'}
                    </span>
                    {isExpanded && (
                        <span style={{
                            background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontWeight: '700',
                            fontSize: '13px',
                            letterSpacing: '0.5px',
                        }}>
                        </span>
                    )}
                    {isExpanded && (
                        <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: '#7c3aed',
                            boxShadow: '0 0 15px rgba(124, 58, 237, 0.6)',
                            animation: 'pulse-dot 2s ease-in-out infinite',
                            display: 'inline-block',
                        }} />
                    )}
                </button>
            </div>

            {/* Logo */}
            <div style={logoStyle}>
                {isExpanded ? (
                    <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '18px',
                                boxShadow: '0 0 30px rgba(76, 29, 149, 0.3)',
                            }}>
                                
                            </div>
                            <div>
                                <div style={{ color: '#f8fafc', fontSize: '16px', fontWeight: 'bold' }}>
                                    Strategy Builder
                                </div>
                                <div style={{ color: '#64748b', fontSize: '10px', fontWeight: '400', marginTop: '1px' }}>
                                    No-Code Trading
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '18px',
                        margin: '0 auto',
                        boxShadow: '0 0 30px rgba(76, 29, 149, 0.3)',
                    }}>
                        
                    </div>
                )}
            </div>

            {/* Contenu */}
            <div style={{ 
                flex: 1, 
                padding: isExpanded ? '8px 12px' : '8px 8px', 
                overflowY: 'auto',
                position: 'relative',
                zIndex: 1,
            }}>
                {/* BLOCS */}
                {isExpanded && <div style={sectionTitleStyle}> BLOCS</div>}
                
                <SidebarButton
                    onClick={() => onAddNode('indicator')}
                    icon="📊"
                    label="Indicateur"
                    color="#3b82f6"
                />
                <SidebarButton
                    onClick={() => onAddNode('condition')}
                    icon="⚖️"
                    label="Condition"
                    color="#10b981"
                />
                <SidebarButton
                    onClick={() => onAddNode('action')}
                    icon="⚡"
                    label="Action"
                    color="#ef4444"
                />
                <SidebarButton
                    onClick={() => onAddNode('exit')}
                    icon="🚪"
                    label="Sortie (SL/TP)"
                    color="#8b5cf6"
                />

                <Divider />

                {/* ACTIONS */}
                {isExpanded && <div style={sectionTitleStyle}> ACTIONS</div>}
                
                <SidebarButton
                    onClick={onDelete}
                    icon="🗑️"
                    label="Supprimer"
                    color="#ef4444"
                    disabled={!selectedNode}
                    title={selectedNode ? "Supprimer le bloc sélectionné" : "Sélectionnez un bloc à supprimer"}
                />
                <SidebarButton
                    onClick={onClear}
                    icon="🧹"
                    label="Effacer tout"
                    color="#64748b"
                />
                <SidebarButton
                    onClick={onExport}
                    icon="💾"
                    label="Exporter JSON"
                    color="#8b5cf6"
                />
                <SidebarButton
                    onClick={() => onAddNode('logic')}
                    icon="🔀"
                    label="Logique (AND/OR)"
                    color="#f59e0b"
                />
                
                {/* IMPORT JSON - VERSION CORRIGÉE */}
                <div
                    style={{
                        width: isExpanded ? '100%' : '40px',
                        padding: isExpanded ? '8px 14px' : '8px',
                        marginBottom: '4px',
                        backgroundColor: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid rgba(255, 255, 255, 0.04)',
                        borderRadius: '10px',
                        color: '#e2e8f0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isExpanded ? 'flex-start' : 'center',
                        gap: isExpanded ? '12px' : '0',
                        transition: 'all 0.3s ease',
                        fontSize: '13px',
                        fontWeight: '500',
                        position: 'relative',
                        zIndex: 1,
                        backdropFilter: 'blur(4px)',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f59e0b25';
                        e.currentTarget.style.borderColor = '#f59e0b';
                        e.currentTarget.style.boxShadow = '0 0 30px rgba(245, 158, 11, 0.2)';
                        if (isExpanded) e.currentTarget.style.transform = 'translateX(4px)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.style.transform = 'translateX(0)';
                    }}
                    onClick={handleImportClick}
                >
                    <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        flexShrink: 0,
                        backgroundColor: '#f59e0b15',
                        color: '#f59e0b',
                    }}>
                        📂
                    </div>
                    {isExpanded && <span>Importer JSON</span>}
                    
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        accept=".json" 
                        onChange={(e) => {
                            console.log("📂 Fichier sélectionné:", e.target.files?.[0]);
                            if (e.target.files && e.target.files.length > 0) {
                                onImport(e);
                            }
                            e.target.value = '';
                        }} 
                        style={{ 
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            opacity: 0,
                            cursor: 'pointer',
                            zIndex: 2,
                        }} 
                    />
                </div>

                <Divider />

                {/* BACKTEST */}
                {isExpanded && <div style={sectionTitleStyle}> BACKTEST</div>}
                
                <SidebarButton
                    onClick={onRunBacktest}
                    icon={isLoading ? "⏳" : "▶"}
                    label={isLoading ? "Exécution..." : "Lancer"}
                    color="#4c1d95"
                    disabled={isLoading}
                />
            </div>

            {/* Footer */}
            {isExpanded && (
                <div style={{
                    padding: '12px 20px',
                    borderTop: '1px solid rgba(100, 100, 255, 0.08)',
                    fontSize: '10px',
                    color: '#334155',
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 1,
                    background: 'rgba(0,0,0,0.2)',
                    backdropFilter: 'blur(4px)',
                }}>
                    ✦ v2.0 • Backtest Engine ✦
                </div>
            )}

            {/* STYLES CSS POUR LES ANIMATIONS */}
            <style>
                {`
                    @keyframes twinkle {
                        0%, 100% { opacity: 0.2; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                    
                    @keyframes shooting {
                        0% { transform: rotate(-45deg) translateX(0); opacity: 0; }
                        10% { opacity: 1; }
                        90% { opacity: 1; }
                        100% { transform: rotate(-45deg) translateX(-150px); opacity: 0; }
                    }

                    @keyframes pulse-dot {
                        0%, 100% { opacity: 0.4; transform: scale(0.8); }
                        50% { opacity: 1; transform: scale(1.2); }
                    }
                `}
            </style>
        </div>
    );
};

export default Sidebar;