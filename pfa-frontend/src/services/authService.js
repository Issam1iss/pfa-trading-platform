// src/services/authService.js

// ✅ URL CORRECTE POUR LE BACKEND SPRING BOOT
const API_URL = 'http://localhost:8080/api/auth';

export const authService = {
    // ✅ SIGN UP
    signup: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            // ✅ GÉRER LA RÉPONSE CORRECTEMENT
            if (response.ok) {
                const data = await response.json();
                return { success: true, data };
            } else {
                const errorText = await response.text();
                return { success: false, message: errorText || 'Erreur lors de l\'inscription' };
            }
        } catch (error) {
            console.error('❌ Erreur signup:', error);
            return { success: false, message: 'Erreur de connexion au serveur' };
        }
    },

    // ✅ LOGIN
    login: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password })
            });
            
            // ✅ VÉRIFIER SI LA RÉPONSE EST OK
            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('authenticated', 'true');
                localStorage.setItem('user', JSON.stringify(data));
                return { success: true, data };
            } else {
                const errorData = await response.json().catch(() => ({}));
                const message = errorData.message || errorData.error || 'Identifiants incorrects';
                return { success: false, message };
            }
        } catch (error) {
            console.error('❌ Erreur login:', error);
            return { success: false, message: 'Erreur de connexion au serveur' };
        }
    },

    // ✅ LOGOUT
    logout: async () => {
        try {
            await fetch(`${API_URL}/logout`, {
                method: 'POST',
                credentials: 'include',
            });
        } catch (error) {
            console.error('❌ Erreur logout:', error);
        } finally {
            localStorage.removeItem('authenticated');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
    },

    // ✅ CHECK AUTHENTIFICATION
    isAuthenticated: () => {
        return localStorage.getItem('authenticated') === 'true';
    },

    // ✅ GET USER
    getUser: () => {
        const user = localStorage.getItem('user');
        try {
            return user ? JSON.parse(user) : null;
        } catch (e) {
            return null;
        }
    },

    // ✅ GET USER EMAIL
    getUserEmail: () => {
        const user = authService.getUser();
        return user?.email || null;
    }
};