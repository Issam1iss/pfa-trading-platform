// src/pages/SignUp.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export default function SignUp() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        if (password.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);
        const result = await authService.signup(email, password);

        if (result.success) {
            setSuccess('Compte créé avec succès ! Redirection...');
            setTimeout(() => navigate('/login'), 2000);
        } else {
            setError(result.message);
        }
        setLoading(false);
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>📝 Inscription</h2>
                {error && <div style={styles.error}>{error}</div>}
                {success && <div style={styles.success}>{success}</div>}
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
                            placeholder="•••••••• (min 6 caractères)"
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
                        {loading ? 'Création...' : 'Créer mon compte'}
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
    },
    title: {
        color: '#f8fafc',
        textAlign: 'center',
        marginBottom: '30px',
        fontSize: '24px',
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
    success: {
        background: 'rgba(34, 197, 94, 0.2)',
        color: '#22c55e',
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