import React, { useState } from 'react';
import StrategyEditor from './components/editor/StrategyEditor';

function App() {
  const [showEditor, setShowEditor] = useState(false);

  if (showEditor) {
    return (
      <div style={{ width: '100vw', height: '100vh' }}>
        <StrategyEditor />
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      width: '100vw',
      // Dégradé Bleu Royal profond et luxueux
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #172554 100%)',
      margin: 0,
      padding: 0,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Halo lumineux subtil bleu royal */}
      <div style={{
        position: 'absolute',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(37,99,235,0.2) 0%, rgba(0,0,0,0) 70%)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none'
      }}></div>

      <h1 style={{ 
        fontSize: '5.5rem', 
        fontWeight: '800',
        letterSpacing: '-2px',
        margin: '0 0 20px 0',
        textShadow: '0 10px 25px rgba(0,0,0,0.6)',
        // Dégradé argenté/bleuté premium
        background: 'linear-gradient(to bottom right, #ffffff 0%, #bfdbfe 40%, #60a5fa 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        zIndex: 1
      }}>
        Hello trader
      </h1>

      <p style={{ 
        fontSize: '1.4rem', 
        color: '#93c5fd', // Bleu clair pour un contraste élégant
        marginBottom: '50px',
        fontWeight: '300',
        letterSpacing: '1px',
        zIndex: 1
      }}>
        No-Code Trading Strategy Builder
      </p>

      {/* Bouton avec effet Glassmorphism revisité en Royal Blue */}
      <button 
        onClick={() => setShowEditor(true)}
        style={{
          padding: '16px 45px',
          fontSize: '1.2rem',
          fontWeight: '500',
          color: '#ffffff',
          
          // L'effet verre avec une teinte royale
          background: 'rgba(30, 64, 175, 0.2)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '40px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
          
          cursor: 'pointer',
          transition: 'all 0.3s ease-in-out',
          zIndex: 1
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'translateY(-3px)';
          e.target.style.background = 'rgba(30, 64, 175, 0.4)';
          e.target.style.boxShadow = '0 12px 40px 0 rgba(0, 0, 0, 0.5)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.background = 'rgba(30, 64, 175, 0.2)';
          e.target.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.4)';
        }}
      >
        Entrer dans l'espace de travail
      </button>

    </div>
  );
}

export default App;