// src/components/editor/StrategyEditor.jsx
import React, { useState, useCallback, useRef } from 'react';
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
import { useNavigate } from 'react-router-dom';
import { 
    LogOut, 
    Settings, 
    Play, 
    Loader2, 
    X,
    User,
    Calendar,
    DollarSign,
    TrendingDown,
    BarChart3,
    Coins,
    Globe,
    Mail,
    ChevronRight,
    Sparkles,
    AlertCircle
} from 'lucide-react';
import { authService } from '../../services/authService';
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

// Nœuds initiaux avec 2 indicateurs SMA pour tester le crossover
const initialNodes = [
    {
        id: '1',
        type: 'indicator',
        position: { x: 350, y: 100 },
        data: {
            type: 'SMA',
            period: 20,
            label: 'SMA Lent'
        }
    },
    {
        id: '2',
        type: 'indicator',
        position: { x: 350, y: 250 },
        data: {
            type: 'SMA',
            period: 5,
            label: 'SMA Rapide'
        }
    },
    {
        id: '3',
        type: 'condition',
        position: { x: 600, y: 175 },
        data: {
            operator: 'cross_over',
            leftSource: '2',
            rightSource: '1',
            label: 'Croisement HAUT'
        }
    },
    {
        id: '4',
        type: 'action',
        position: { x: 850, y: 175 },
        data: {
            action: 'BUY',
            label: 'Achat'
        }
    },
    {
        id: '5',
        type: 'exit',
        position: { x: 850, y: 300 },
        data: {
            exitType: 'both',
            stopLossPct: 2,
            takeProfitPct: 5,
            label: 'Stop Loss / Take Profit'
        }
    },
];

const initialEdges = [
    {
        id: 'e1-3',
        source: '1',
        target: '3',
        sourceHandle: 'out',
        targetHandle: 'in',
        animated: true,
        style: { stroke: '#888', strokeWidth: 2 }
    },
    {
        id: 'e2-3',
        source: '2',
        target: '3',
        sourceHandle: 'out',
        targetHandle: 'in',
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
    const navigate = useNavigate();
    const user = authService.getUser()
    const handleLogout = async () => {
        await authService.logout();
        navigate('/login');
    };    
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);
    const [results, setResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedNode, setSelectedNode] = useState(null);
    const [showCandles, setShowCandles] = useState(false);
    const [showParamsPanel, setShowParamsPanel] = useState(false);
    const [candleData, setCandleData] = useState([]);
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

    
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

    // Mettre à jour les données d'un nœud
    const updateNodeData = useCallback((nodeId, newData) => {
        setNodes((nds) =>
            nds.map((node) =>
                node.id === nodeId
                    ? { ...node, data: { ...node.data, ...newData } }
                    : node
            )
        );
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
                return { type: 'SMA', period: 14, label: 'Nouvel Indicateur', onUpdate: updateNodeData };
            case 'condition':
                return { operator: '>', label: 'Nouvelle Condition', onUpdate: updateNodeData };
            case 'action':
                return { action: 'BUY', label: 'Nouvelle Action', onUpdate: updateNodeData };
            case 'exit':
                return { exitType: 'both', stopLossPct: 2, takeProfitPct: 5, label: 'Stop Loss / Take Profit', onUpdate: updateNodeData };
            default:
                return { onUpdate: updateNodeData };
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

    // Exporter la stratégie en JSON
    const exportStrategy = () => {
        // Nettoyer les fonctions des données avant export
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
            nodes: cleanNodes,
            edges: edges.map(edge => ({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                sourceHandle: edge.sourceHandle,
                targetHandle: edge.targetHandle
            })),
            exportedAt: new Date().toISOString(),
            version: '2.0'
        };
        
        const dataStr = JSON.stringify(strategy, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        const exportFileDefaultName = `strategy_${Date.now()}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    // Importer une stratégie depuis JSON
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
                
                // RESTAURER TOUTES LES DONNÉES DES NŒUDS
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

    // Panneau de paramètres flottant - TOUS LES CHAMPS EN TEXT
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
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h4 style={{ color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Settings size={16} color="#f59e0b" />
                    Paramètres du Backtest
                </h4>
                <button 
                    onClick={() => setShowParamsPanel(false)} 
                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px' }}
                >
                    <X size={18} />
                </button>
            </div>
            
            {/* Capital initial */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <DollarSign size={12} color="#94a3b8" />
                        Capital initial
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                    placeholder="10000"
                />
            </div>
            
            {/* Commission */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Coins size={12} color="#94a3b8" />
                        Commission
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                    placeholder="1"
                />
            </div>
            
            {/* Slippage */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <TrendingDown size={12} color="#94a3b8" />
                        Slippage (%)
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                    placeholder="0.0001"
                />
            </div>
            
            {/* Taille position */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <BarChart3 size={12} color="#94a3b8" />
                        Taille position
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                    placeholder="10000"
                />
            </div>
            
            {/* Paire de devises */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Globe size={12} color="#94a3b8" />
                        Paire de devises
                    </span>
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
                            fontSize: '13px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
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
                            fontSize: '13px',
                            fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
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
                
            </div>
            
            {/* Date de début */}
            <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} color="#94a3b8" />
                        Date de début
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                />
            </div>
            
            {/* Date de fin */}
            <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} color="#94a3b8" />
                        Date de fin
                    </span>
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
                        fontSize: '14px',
                        fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    }}
                />
            </div>
            
            {/* Bouton lancer */}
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
                    fontSize: '14px',
                    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                }}
            >
                {isLoading ? <Loader2 size={16} className="spin" /> : <Play size={16} />}
                {isLoading ? 'Exécution...' : 'Lancer le backtest'}
            </button>
        </div>
    );

    return (
        <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', margin: 0, padding: 0, fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>

            {/* HEADER AVEC LOGOUT */}
           <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 24px',
    background: '#0c0e1a',
    borderBottom: '1px solid rgba(100, 100, 255, 0.1)',
    flexShrink: 0,
    zIndex: 10,
    height: '50px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
}}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        
    </div>

    {/* MESSAGE DÉPLACÉ À DROITE AVEC LE BOUTON */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ color: '#64748b', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={12} color="#64748b" />
            {user?.email?.split('@')[0] || 'User'}
        </span>
        <button
            onClick={handleLogout}
            style={{
                padding: '4px 14px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#ef4444',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '12px',
                transition: 'all 0.3s ease',
                fontFamily: 'Inter, system-ui, -apple-system, sans-serif', // 👈 POLICE ICI
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
            }}
        >
            <LogOut size={12} />
            Déconnexion
        </button>
    </div>
</div>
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
            
            {/* Contenu principal avec décalage pour la sidebar */}
            <div style={{ flex: 1, marginLeft: '280px', display: 'flex', flexDirection: 'column' }}>
                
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
                        <Panel position="top-left" style={{ backgroundColor: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
                            <Sparkles size={12} style={{ display: 'inline', marginRight: '6px' }} />
                            Glissez-déposez des blocs | Connectez les entrées/sorties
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