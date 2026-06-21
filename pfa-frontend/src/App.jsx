// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import StrategyEditor from './components/editor/StrategyEditor';
import { authService } from './services/authService';

function PrivateRoute({ children }) {
    return authService.isAuthenticated() ? children : <Navigate to="/login" />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* ✅ REDIRIGER VERS LOGIN */}
                <Route path="/" element={<Navigate to="/login" />} />
                
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
                
                {/* ✅ HOMEPAGE PROTÉGÉE */}
                <Route path="/home" element={
                    <PrivateRoute>
                        <HomePage />
                    </PrivateRoute>
                } />
                
                {/* ✅ WORKSPACE PROTÉGÉ */}
                <Route path="/workspace" element={
                    <PrivateRoute>
                        <StrategyEditor />
                    </PrivateRoute>
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;