// src/pages/SignUp.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export default function SignUp() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        setLoading(true);

        const result = await authService.signup(email, password);

        if (result.success) {
            navigate('/login');
        } else {
            setError(result.message || 'Erreur lors de l\'inscription');
        }
        setLoading(false);
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {/* ✅ BOUTON RETOUR EN HAUT */}
                <button
                    onClick={() => navigate('/')}
                    style={styles.backButton}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#60a5fa';
                        e.currentTarget.style.transform = 'translateX(-4px)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#94a3b8';
                        e.currentTarget.style.transform = 'translateX(0)';
                    }}
                >
                    ← Retour à l'accueil
                </button>

                <h2 style={styles.title}>📝 Inscription</h2>
                {error && <div style={styles.error}>{error}</div>}
                <form onSubmit={handleSignUp}>
                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="exemple@email.com"
                            required
                            style={styles.input}
                        />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Mot de passe</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            style={styles.input}
                        />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Confirmer le mot de passe</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            style={styles.input}
                        />
                    </div>
                    <button type="submit" disabled={loading} style={styles.button}>
                        {loading ? 'Inscription...' : "S'inscrire"}
                    </button>
                </form>
                <p style={styles.link}>
                    Déjà un compte ? <Link to="/login">Se connecter</Link>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 100%)',
    },
    card: {
        background: '#1a1a2e',
        padding: '40px',
        borderRadius: '16px',
        width: '400px',
        border: '1px solid rgba(100, 100, 255, 0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        position: 'relative',
    },
    // ✅ STYLE DU BOUTON RETOUR
    backButton: {
        position: 'absolute',
        top: '16px',
        left: '16px',
        background: 'none',
        border: 'none',
        color: '#94a3b8',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        padding: '4px 8px',
        borderRadius: '6px',
    },
    title: {
        color: '#f8fafc',
        textAlign: 'center',
        marginBottom: '30px',
        fontSize: '24px',
        marginTop: '10px',
    },
    field: {
        marginBottom: '20px',
    },
    label: {
        color: '#94a3b8',
        display: 'block',
        marginBottom: '8px',
        fontSize: '14px',
    },
    input: {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        background: '#0f172a',
        border: '1px solid #334155',
        color: '#f8fafc',
        fontSize: '16px',
        boxSizing: 'border-box',
    },
    button: {
        width: '100%',
        padding: '12px',
        background: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
        border: 'none',
        borderRadius: '8px',
        color: 'white',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer',
        marginTop: '10px',
        transition: 'all 0.3s ease',
    },
    error: {
        background: 'rgba(239, 68, 68, 0.2)',
        color: '#ef4444',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'center',
    },
    link: {
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '14px',
    }
};