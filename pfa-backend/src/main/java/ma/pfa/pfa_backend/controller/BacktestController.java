package ma.pfa.pfa_backend.controller;

import ma.pfa.pfa_backend.engine.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import java.util.*;

@RestController
@RequestMapping("/api/backtest")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class BacktestController {

    @Autowired
    private StrategyBuilder strategyBuilder;

    @PostMapping("/run")
    public ResponseEntity<BacktestResponse> runBacktest(@RequestBody Map<String, Object> request) {
        try {
            // Récupérer les paramètres
            double initialCapital = 10000.0;
            double commission = 1.0;
            double slippage = 0.0001;
            double positionSize = 10000.0;
            
            if (request.containsKey("parameters")) {
                Map<String, Object> params = (Map<String, Object>) request.get("parameters");
                if (params.containsKey("initialCapital")) {
                    initialCapital = ((Number) params.get("initialCapital")).doubleValue();
                }
                if (params.containsKey("commission")) {
                    commission = ((Number) params.get("commission")).doubleValue();
                }
                if (params.containsKey("slippage")) {
                    slippage = ((Number) params.get("slippage")).doubleValue();
                }
                if (params.containsKey("positionSize")) {
                    positionSize = ((Number) params.get("positionSize")).doubleValue();
                }
            }
            
            // Chargement du fichier CSV
            List<Candle> candles = DataLoader.loadFromCSV("EURUSD.csv");
            
            System.out.println("=== BACKTEST INITIALISÉ ===");
            System.out.println("Fichier chargé: " + candles.size() + " bougies");
            if (!candles.isEmpty()) {
                System.out.println("Plage: " + candles.get(0).getTimestamp() + " -> " + candles.get(candles.size() - 1).getTimestamp());
            }
            
            // Initialisation du moteur de backtest
            BacktestEngine engine = new BacktestEngine(initialCapital, commission, slippage, positionSize);
            engine.loadData(candles);
            
            // Construction de la stratégie depuis les noeuds
            List<Map<String, Object>> nodes = (List<Map<String, Object>>) request.get("nodes");
            List<Map<String, Object>> edges = (List<Map<String, Object>>) request.get("edges");
            
            DynamicStrategy strategy = strategyBuilder.buildFromNodes(nodes, edges);
            engine.setStrategy(strategy);
            
            // Exécution du backtest
            long startTime = System.currentTimeMillis();
            engine.run();
            long executionTime = System.currentTimeMillis() - startTime;
            
            // Récupération des résultats
            List<Double> equityCurve = engine.getEquityCurve();
            List<Double> drawdownCurve = calculateDrawdownCurve(equityCurve);
            
            // Création de la réponse AVEC les bougies
            BacktestResponse response = new BacktestResponse(
                engine.getTotalReturn() * 100,
                engine.getMaxDrawdown() * 100,
                engine.getWinRate() * 100,
                engine.getProfitFactor(),
                engine.getCurrentCapital(),
                engine.getTrades().size(),
                equityCurve,
                drawdownCurve,
                engine.getTrades(),
                "Stratégie Dynamique",
                executionTime,
                candles  // Inclusion des bougies
            );
            
            System.out.println("=== BACKTEST TERMINÉ ===");
            System.out.println("Trades exécutés: " + engine.getTrades().size());
            System.out.println("Capital final: " + String.format("%.2f", engine.getCurrentCapital()));
            System.out.println("Temps d'exécution: " + executionTime + " ms");
            System.out.println("Bougies incluses dans la réponse: " + candles.size());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("=== ERREUR BACKTEST ===");
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    
    private List<Double> calculateDrawdownCurve(List<Double> equityCurve) {
        List<Double> drawdowns = new ArrayList<>();
        if (equityCurve == null || equityCurve.isEmpty()) {
            return drawdowns;
        }
        
        double peak = equityCurve.get(0);
        for (double equity : equityCurve) {
            if (equity > peak) {
                peak = equity;
            }
            double drawdown = (peak - equity) / peak * 100;
            drawdowns.add(drawdown);
        }
        return drawdowns;
    }
}