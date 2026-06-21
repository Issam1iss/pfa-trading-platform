// src/components/editor/StrategyEditor.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    Background,
    Controls,
    MiniMap,
    Panel
} from 'reactflow';
import 'reactflow/dist/style.css';

import IndicatorNode from './nodes/IndicatorNode';
import ConditionNode from './nodes/ConditionNode';
import ActionNode from './nodes/ActionNode';
import ExitConditionNode from './nodes/ExitConditionNode';
import BacktestResults from './BacktestResults';
import CandleModal from './CandleModal';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';

const nodeTypes = {
    indicator: IndicatorNode,
    condition: ConditionNode,
    action: ActionNode,
    exit: ExitConditionNode,
};

// ✅ NŒUDS INITIAUX AVEC LES BONS HANDLES
const initialNodes = [
    {
        id: '1',
        type: 'indicator',
        position: { x: 100, y: 100 },
        data: {
            type: 'SMA',
            period: 20,
            label: 'SMA Lent',
            source: 'close',
            onUpdate: null  // Sera remplacé par la vraie fonction
        }
    },
    {
        id: '2',
        type: 'indicator',
        position: { x: 100, y: 250 },
        data: {
            type: 'SMA',
            period: 5,
            label: 'SMA Rapide',
            source: 'close',
            onUpdate: null
        }
    },
    {
        id: '3',
        type: 'condition',
        position: { x: 350, y: 175 },
        data: {
            operator: 'cross_over',
            leftSource: '2',
            rightSource: '1',
            label: 'Croisement HAUT',
            onUpdate: null
        }
    },
    {
        id: '4',
        type: 'action',
        position: { x: 600, y: 175 },
        data: {
            action: 'BUY',
            label: 'Achat',
            onUpdate: null
        }
    },
    {
        id: '5',
        type: 'exit',
        position: { x: 600, y: 300 },
        data: {
            exitType: 'both',
            stopLossPct: 2,
            takeProfitPct: 5,
            label: 'Stop Loss / Take Profit',
            onUpdate: null
        }
    },
];

// ✅ EDGES CORRECTS
const initialEdges = [
    {
        id: 'e1-3-left',
        source: '1',
        target: '3',
        sourceHandle: 'out',
        targetHandle: 'left',
        animated: true,
        style: { stroke: '#888', strokeWidth: 2 }
    },
    {
        id: 'e2-3-right',
        source: '2',
        target: '3',
        sourceHandle: 'out',
        targetHandle: 'right',
        animated: true,
        style: { stroke: '#888', strokeWidth: 2 }
    },
    {
        id: 'e3-4',
        source: '3',
        target: '4',
        sourceHandle: 'out',
        targetHandle: 'in',
        animated: true,
        style: { stroke: '#4c1d95', strokeWidth: 2 }
    },
    {
        id: 'e4-5',
        source: '4',
        target: '5',
        sourceHandle: 'out',
        targetHandle: 'in',
        animated: true,
        style: { stroke: '#8b5cf6', strokeWidth: 2 }
    },
];

export default function StrategyEditor() {
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState(initialEdges);
    const [results, setResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedNode, setSelectedNode] = useState(null);
    const [showCandles, setShowCandles] = useState(false);
    const [showParamsPanel, setShowParamsPanel] = useState(false);
    const [candleData, setCandleData] = useState([]);
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
    const [isInitialized, setIsInitialized] = useState(false);
    
    // Paramètres du backtest
    const [backtestParams, setBacktestParams] = useState({
        initialCapital: 10000,
        commission: 1,
        slippage: 0.0001,
        positionSize: 10000,
        baseCurrency: 'EUR',
        targetCurrency: 'USD',
        startDate: '2024-01-01',
        endDate: '2024-12-31'
    });
    
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);

    // ✅ METTRE À JOUR LES DONNÉES D'UN NŒUD
    const updateNodeData = useCallback((nodeId, newData) => {
        console.log(`🔄 Mise à jour du nœud ${nodeId}:`, newData);
        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === nodeId) {
                    return { 
                        ...node, 
                        data: { 
                            ...node.data, 
                            ...newData,
                            onUpdate: updateNodeData 
                        } 
                    };
                }
                return node;
            })
        );
    }, []);

    // ✅ INITIALISER LES NŒUDS AVEC LA BONNE FONCTION
    useEffect(() => {
        if (!isInitialized) {
            const initializedNodes = initialNodes.map(node => ({
                ...node,
                data: {
                    ...node.data,
                    onUpdate: updateNodeData
                }
            }));
            setNodes(initializedNodes);
            setIsInitialized(true);
            console.log('✅ Nœuds initialisés avec onUpdate');
        }
    }, [updateNodeData, isInitialized]);

    const onNodesChange = useCallback(
        (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );

    const onEdgesChange = useCallback(
        (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );

    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#888', strokeWidth: 2 } }, eds)),
        []
    );

    const onNodeClick = useCallback((event, node) => {
        setSelectedNode(node);
    }, []);

    const onPaneClick = useCallback(() => {
        setSelectedNode(null);
    }, []);

    // Ajouter un nouveau nœud avec callback de mise à jour
    const addNode = (type) => {
        const defaultData = getDefaultData(type);
        const newNode = {
            id: `${type}_${Date.now()}`,
            type: type,
            position: { x: Math.random() * 400 + 350, y: Math.random() * 400 + 100 },
            data: {
                ...defaultData,
                onUpdate: updateNodeData
            },
        };
        setNodes((nds) => nds.concat(newNode));
    };

    const getDefaultData = (type) => {
        switch (type) {
            case 'indicator':
                return { 
                    type: 'SMA', 
                    period: 14, 
                    label: 'Nouvel Indicateur', 
                    source: 'close',
                    maColor: '#f59e0b',
                    maWidth: 2
                };
            case 'condition':
                return { operator: '>', label: 'Nouvelle Condition' };
            case 'action':
                return { action: 'BUY', label: 'Nouvelle Action' };
            case 'exit':
                return { exitType: 'both', stopLossPct: 2, takeProfitPct: 5, label: 'Stop Loss / Take Profit' };
            default:
                return {};
        }
    };

    // Supprimer le nœud sélectionné
    const deleteSelectedNode = () => {
        if (selectedNode) {
            setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
            setEdges((eds) => eds.filter(
                (edge) => edge.source !== selectedNode.id && edge.target !== selectedNode.id
            ));
            setSelectedNode(null);
        }
    };

    // ✅ EXPORTER LA STRATÉGIE
    const exportStrategy = () => {
        const cleanNodes = nodes.map(node => {
            const { onUpdate, ...cleanData } = node.data;
            return {
                id: node.id,
                type: node.type,
                position: node.position,
                data: cleanData
            };
        });
        
        const strategy = {
            version: '2.0',
            exportedAt: new Date().toISOString(),
            nodes: cleanNodes,
            edges: edges.map(edge => ({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                sourceHandle: edge.sourceHandle || null,
                targetHandle: edge.targetHandle || null,
                animated: edge.animated !== undefined ? edge.animated : true,
                style: edge.style || { stroke: '#888', strokeWidth: 2 }
            }))
        };
        
        console.log("📤 Export de la stratégie:", strategy);
        
        const dataStr = JSON.stringify(strategy, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', url);
        linkElement.setAttribute('download', `strategy_${Date.now()}.json`);
        document.body.appendChild(linkElement);
        linkElement.click();
        document.body.removeChild(linkElement);
        URL.revokeObjectURL(url);
    };

    // ✅ IMPORTER LA STRATÉGIE
    const importStrategy = (event) => {
        const file = event.target.files[0];
        console.log("📂 Fichier sélectionné:", file?.name);
        
        if (!file) {
            console.log("❌ Aucun fichier sélectionné");
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const strategy = JSON.parse(e.target.result);
                console.log("✅ Stratégie parsée:", strategy);
                
                if (!strategy.nodes || !strategy.edges) {
                    alert('❌ Format de fichier invalide');
                    return;
                }
                
                // ✅ RESTAURER TOUTES LES DONNÉES DES NŒUDS
                const restoredNodes = strategy.nodes.map(node => {
                    const data = node.data || {};
                    let restoredData = { ...data };
                    
                    switch (node.type) {
                        case 'indicator':
                            restoredData = {
                                ...restoredData,
                                type: data.type || 'SMA',
                                period: data.period || 14,
                                label: data.label || 'Indicateur',
                                source: data.source || 'close',
                                smaType: data.smaType || 'simple',
                                rsiLevels: data.rsiLevels || { overbought: 70, oversold: 30 },
                                maColor: data.maColor || '#f59e0b',
                                maWidth: data.maWidth || 2,
                                onUpdate: updateNodeData
                            };
                            break;
                            
                        case 'condition':
                            restoredData = {
                                ...restoredData,
                                operator: data.operator || '>',
                                label: data.label || 'Condition',
                                leftSource: data.leftSource || '',
                                rightSource: data.rightSource || '',
                                onUpdate: updateNodeData
                            };
                            break;
                            
                        case 'action':
                            restoredData = {
                                ...restoredData,
                                action: data.action || 'BUY',
                                label: data.label || 'Action',
                                onUpdate: updateNodeData
                            };
                            break;
                            
                        case 'exit':
                            restoredData = {
                                ...restoredData,
                                exitType: data.exitType || 'both',
                                stopLossPct: data.stopLossPct || 2,
                                takeProfitPct: data.takeProfitPct || 5,
                                label: data.label || 'Stop Loss / Take Profit',
                                onUpdate: updateNodeData
                            };
                            break;
                            
                        default:
                            restoredData = {
                                ...restoredData,
                                onUpdate: updateNodeData
                            };
                    }
                    
                    return {
                        id: node.id,
                        type: node.type,
                        position: node.position || { x: 350, y: 100 },
                        data: restoredData
                    };
                });
                
                console.log("✅ Nœuds restaurés:", restoredNodes.length);
                
                setNodes(restoredNodes);
                setEdges(strategy.edges);
                
                setTimeout(() => {
                    if (reactFlowInstance) {
                        reactFlowInstance.fitView({ padding: 0.2 });
                    }
                }, 100);
                
                alert(`✅ Stratégie importée avec succès ! (${restoredNodes.length} nœuds, ${strategy.edges.length} connexions)`);
                
            } catch (error) {
                console.error('❌ Erreur:', error);
                alert(`❌ Erreur: ${error.message}`);
            }
        };
        reader.readAsText(file);
        event.target.value = '';
    };

    // Exécuter le backtest
    const handleRunBacktest = async (params = backtestParams) => {
        const strategyData = {
            nodes: nodes.map(node => ({
                id: node.id,
                type: node.type,
                data: node.data
            })),
            edges: edges.map(edge => ({
                source: edge.source,
                target: edge.target
            })),
            parameters: {
                initialCapital: params.initialCapital,
                commission: params.commission,
                slippage: params.slippage,
                positionSize: params.positionSize,
                baseCurrency: params.baseCurrency,
                targetCurrency: params.targetCurrency,
                startDate: params.startDate,
                endDate: params.endDate
            }
        };

        setIsLoading(true);

        try {
            console.log("=== ENVOI DE LA STRATÉGIE ===");
            console.log("Nœuds:", strategyData.nodes.length);
            console.log("Edges:", strategyData.edges.length);
            console.log("Paramètres:", strategyData.parameters);
            
            const response = await fetch('/api/backtest/run', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(strategyData),
            });

            console.log("Statut réponse:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Erreur réponse:", errorText);
                throw new Error(`Erreur serveur: ${response.status} - ${errorText}`);
            }

            const result = await response.json();
            console.log("=== RÉSULTAT REÇU ===");
            
            setResults(result);
            if (result.candles) {
                setCandleData(result.candles);
            }

        } catch (error) {
            console.error("=== ERREUR ===");
            console.error("Message:", error.message);
            alert(`Impossible de récupérer les résultats: ${error.message}\n\nVérifie la console du backend.`);
        } finally {
            setIsLoading(false);
        }
    };

    // Nettoyer le canvas
    const clearCanvas = () => {
        if (window.confirm('Êtes-vous sûr de vouloir effacer toute la stratégie ?')) {
            setNodes([]);
            setEdges([]);
        }
    };

    // ✅ RÉINITIALISER LA STRATÉGIE PAR DÉFAUT
    const resetToDefaultStrategy = () => {
        const resetNodes = initialNodes.map(node => ({
            ...node,
            data: {
                ...node.data,
                onUpdate: updateNodeData
            }
        }));
        setNodes(resetNodes);
        setEdges(initialEdges);
        alert('✅ Stratégie réinitialisée !');
    };

    // Panneau de paramètres flottant
    const ParametersPanel = () => (
        <div style={{
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            backgroundColor: '#1e293b',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #334155',
            width: '320px',
            zIndex: 200,
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h4 style={{ color: '#f8fafc', margin: 0 }}>⚙️ Paramètres du Backtest</h4>
                <button 
                    onClick={() => setShowParamsPanel(false)} 
                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px' }}
                >
                    ✕
                </button>
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    💰 Capital initial (€)
                </label>
                <input
                    type="text"
                    value={backtestParams.initialCapital}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^\d*\.?\d*$/.test(val)) {
                            setBacktestParams({...backtestParams, initialCapital: val === '' ? 0 : parseFloat(val)});
                        }
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                    placeholder="10000"
                />
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    💸 Commission (€)
                </label>
                <input
                    type="text"
                    value={backtestParams.commission}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^\d*\.?\d*$/.test(val)) {
                            setBacktestParams({...backtestParams, commission: val === '' ? 0 : parseFloat(val)});
                        }
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                    placeholder="1"
                />
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    📉 Slippage (%)
                </label>
                <input
                    type="text"
                    value={backtestParams.slippage}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^\d*\.?\d*$/.test(val)) {
                            setBacktestParams({...backtestParams, slippage: val === '' ? 0 : parseFloat(val)});
                        }
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                    placeholder="0.0001"
                />
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    📊 Taille position (€)
                </label>
                <input
                    type="text"
                    value={backtestParams.positionSize}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val === '' || /^\d*\.?\d*$/.test(val)) {
                            setBacktestParams({...backtestParams, positionSize: val === '' ? 0 : parseFloat(val)});
                        }
                    }}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                    placeholder="10000"
                />
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    📊 Paire de devises
                </label>
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr auto 1fr', 
                    gap: '8px',
                    alignItems: 'center'
                }}>
                    <select
                        value={backtestParams.baseCurrency}
                        onChange={(e) => setBacktestParams({...backtestParams, baseCurrency: e.target.value})}
                        style={{ 
                            padding: '10px', 
                            borderRadius: '6px', 
                            background: '#1e293b', 
                            border: '1px solid #4c1d95',
                            color: 'white',
                            fontSize: '13px'
                        }}
                    >
                        <option value="EUR">🇪🇺 EUR</option>
                        <option value="USD">🇺🇸 USD</option>
                        <option value="GBP">🇬🇧 GBP</option>
                        <option value="JPY">🇯🇵 JPY</option>
                        <option value="CHF">🇨🇭 CHF</option>
                        <option value="CAD">🇨🇦 CAD</option>
                        <option value="AUD">🇦🇺 AUD</option>
                        <option value="NZD">🇳🇿 NZD</option>
                        <option value="MAD">🇲🇦 MAD</option>
                    </select>
                    
                    <div style={{ textAlign: 'center', fontSize: '18px', fontWeight: 'bold', color: '#4c1d95' }}>
                        /
                    </div>
                    
                    <select
                        value={backtestParams.targetCurrency}
                        onChange={(e) => setBacktestParams({...backtestParams, targetCurrency: e.target.value})}
                        style={{ 
                            padding: '10px', 
                            borderRadius: '6px', 
                            background: '#1e293b', 
                            border: '1px solid #4c1d95',
                            color: 'white',
                            fontSize: '13px'
                        }}
                    >
                        <option value="USD">🇺🇸 USD</option>
                        <option value="EUR">🇪🇺 EUR</option>
                        <option value="GBP">🇬🇧 GBP</option>
                        <option value="JPY">🇯🇵 JPY</option>
                        <option value="CHF">🇨🇭 CHF</option>
                        <option value="CAD">🇨🇦 CAD</option>
                        <option value="AUD">🇦🇺 AUD</option>
                        <option value="NZD">🇳🇿 NZD</option>
                        <option value="MAD">🇲🇦 MAD</option>
                    </select>
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '5px', textAlign: 'center' }}>
                    1 {backtestParams.baseCurrency} = ? {backtestParams.targetCurrency}
                </div>
            </div>
            
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    📅 Date de début
                </label>
                <input
                    type="date"
                    value={backtestParams.startDate}
                    onChange={(e) => setBacktestParams({...backtestParams, startDate: e.target.value})}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                />
            </div>
            
            <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    📅 Date de fin
                </label>
                <input
                    type="date"
                    value={backtestParams.endDate}
                    onChange={(e) => setBacktestParams({...backtestParams, endDate: e.target.value})}
                    style={{ 
                        width: '100%', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        background: '#0f172a', 
                        border: '1px solid #4c1d95',
                        color: 'white',
                        fontSize: '14px'
                    }}
                />
            </div>
            
            <button
                onClick={() => {
                    handleRunBacktest(backtestParams);
                    setShowParamsPanel(false);
                }}
                disabled={isLoading}
                style={{ 
                    width: '100%', 
                    padding: '12px', 
                    background: isLoading ? '#64748b' : '#4c1d95', 
                    border: 'none', 
                    borderRadius: '8px', 
                    color: 'white', 
                    cursor: isLoading ? 'not-allowed' : 'pointer', 
                    fontWeight: 'bold',
                    fontSize: '14px'
                }}
            >
                {isLoading ? '⏳ Exécution...' : '▶ Lancer le backtest'}
            </button>
        </div>
    );

    return (
        <div style={{ height: '100vh', width: '100vw', display: 'flex', margin: 0, padding: 0 }}>
            
            {/* Sidebar à gauche */}
            <Sidebar 
                onAddNode={addNode}
                onDelete={deleteSelectedNode}
                onClear={clearCanvas}
                onExport={exportStrategy}
                onImport={importStrategy}
                onRunBacktest={() => setShowParamsPanel(true)}
                isLoading={isLoading}
                selectedNode={selectedNode}
                onToggleSidebar={setIsSidebarExpanded}
            />
            
            {/* Contenu principal */}
            <div style={{ flex: 1, marginLeft: isSidebarExpanded ? '280px' : '60px', display: 'flex', flexDirection: 'column', transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                
                <Toolbar
                    onShowCandles={() => setShowCandles(true)}
                    onConfigurer={() => setShowParamsPanel(true)}
                    candleData={candleData}
                    baseCurrency={backtestParams.baseCurrency}
                    targetCurrency={backtestParams.targetCurrency}
                    isSidebarExpanded={isSidebarExpanded}
                />
                
                {/* Canvas React Flow */}
                <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative' }}>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onInit={setReactFlowInstance}
                        onNodeClick={onNodeClick}
                        onPaneClick={onPaneClick}
                        nodeTypes={nodeTypes}
                        fitView
                        snapToGrid
                        snapGrid={[15, 15]}
                        defaultEdgeOptions={{
                            animated: true,
                            style: { stroke: '#888', strokeWidth: 2 }
                        }}
                    >
                        <Background color="#cbd5e0" gap={16} size={1} />
                        <Controls />
                        <MiniMap 
                            nodeStrokeWidth={3}
                            zoomable
                            pannable
                            style={{
                                backgroundColor: '#f8fafc'
                            }}
                        />
                        <Panel position="top-left" style={{ backgroundColor: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px' }}>
                            🖱️ Glissez-déposez des blocs | Connectez les entrées/sorties
                        </Panel>
                    </ReactFlow>
                </div>
            </div>
            
            {/* Panneau des paramètres flottant */}
            {showParamsPanel && <ParametersPanel />}
            
            {/* Modal des résultats */}
            {results && (
                <BacktestResults 
                    results={results} 
                    onClose={() => setResults(null)}
                    startDate={backtestParams.startDate}
                    endDate={backtestParams.endDate}
                />
            )}
            
            {/* Modal des chandeliers */}
            {showCandles && (
                <CandleModal 
                    isOpen={showCandles} 
                    onClose={() => setShowCandles(false)} 
                    candleData={candleData}
                    baseCurrency={backtestParams.baseCurrency}
                    targetCurrency={backtestParams.targetCurrency}
                    strategyNodes={nodes}
                />
            )}
        </div>
    );
}