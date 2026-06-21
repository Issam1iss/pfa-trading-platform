// src/services/authService.js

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
            const data = await response.text();
            return { success: response.ok, message: data };
        } catch (error) {
            return { success: false, message: 'Erreur de connexion' };
        }
    },

    // ✅ LOGIN
    login: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',  // ✅ ENVOIE LES COOKIES
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('authenticated', 'true');
                localStorage.setItem('user', JSON.stringify(data));
                return { success: true, data };
            } else {
                return { success: false, message: data };
            }
        } catch (error) {
            return { success: false, message: 'Erreur de connexion' };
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
            console.error('Erreur logout:', error);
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
        return user ? JSON.parse(user) : null;
    }
};