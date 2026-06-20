// src/App.jsx
import React, { useState } from 'react';
import HomePage from './pages/HomePage';
import StrategyEditor from './components/editor/StrategyEditor';

function App() {
    const [showWorkspace, setShowWorkspace] = useState(false);

    if (!showWorkspace) {
        return <HomePage onEnterWorkspace={() => setShowWorkspace(true)} />;
    }

    return <StrategyEditor />;
}

export default App;