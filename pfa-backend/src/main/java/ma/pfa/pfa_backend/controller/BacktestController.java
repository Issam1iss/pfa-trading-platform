//basketcontroller.java
package ma.pfa.pfa_backend.controller;

import ma.pfa.pfa_backend.engine.*;
import ma.pfa.pfa_backend.service.MarketDataService;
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
    
    @Autowired
    private MarketDataService marketDataService;  // Injection du service

    @PostMapping("/run")
    public ResponseEntity<BacktestResponse> runBacktest(@RequestBody Map<String, Object> request) {
        try {
            // Récupérer les paramètres
            double initialCapital = 10000.0;
            double commission = 1.0;
            double slippage = 0.0001;
            double positionSize = 10000.0;
            
            // Paramètres de la paire de devises
            String baseCurrency = "EUR";
            String targetCurrency = "USD";
            String startDate = "2024-01-01";
            String endDate = "2024-12-31";
            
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
                if (params.containsKey("baseCurrency")) {
                    baseCurrency = (String) params.get("baseCurrency");
                }
                if (params.containsKey("targetCurrency")) {
                    targetCurrency = (String) params.get("targetCurrency");
                }
                if (params.containsKey("startDate")) {
                    startDate = (String) params.get("startDate");
                }
                if (params.containsKey("endDate")) {
                    endDate = (String) params.get("endDate");
                }
            }
            
            // Vérifier que l'API est disponible
            if (!marketDataService.isApiAvailable()) {
                System.err.println("API CurrencyArchive non disponible. Vérifiez que Docker tourne.");
                return ResponseEntity.status(503).body(null); // Service Unavailable
            }
            
            // Récupérer les données historiques depuis l'API
            List<Candle> candles = marketDataService.getHistoricalData(
                baseCurrency, 
                targetCurrency, 
                startDate, 
                endDate
            );
            
            if (candles.isEmpty()) {
                System.err.println("Aucune donnée récupérée pour " + baseCurrency + "/" + targetCurrency);
                return ResponseEntity.noContent().build();
            }
            
            System.out.println("=== BACKTEST INITIALISÉ ===");
            System.out.println("Paire: " + baseCurrency + "/" + targetCurrency);
            System.out.println("Période: " + startDate + " -> " + endDate);
            System.out.println("Bougies chargées: " + candles.size());
            System.out.println("Taux actuel: " + marketDataService.getCurrentRate(baseCurrency, targetCurrency));
            
            // Initialisation du moteur
            BacktestEngine engine = new BacktestEngine(initialCapital, commission, slippage, positionSize);
            engine.loadData(candles);
            
            // Construction de la stratégie
            List<Map<String, Object>> nodes = (List<Map<String, Object>>) request.get("nodes");
            List<Map<String, Object>> edges = (List<Map<String, Object>>) request.get("edges");
            
            DynamicStrategy strategy = strategyBuilder.buildFromNodes(nodes, edges);
            engine.setStrategy(strategy);
            
            // Exécution
            long startTime = System.currentTimeMillis();
            engine.run();
            long executionTime = System.currentTimeMillis() - startTime;
            
            // Récupération des résultats
            List<Double> equityCurve = engine.getEquityCurve();
            List<Double> drawdownCurve = engine.getDrawdownCurve();
            if (drawdownCurve == null || drawdownCurve.isEmpty()) {
                drawdownCurve = new ArrayList<>();
                for (int i = 0; i < equityCurve.size(); i++) {
                    drawdownCurve.add(0.0);
                }
            }
            
            System.out.println("📊 Equity Curve: " + equityCurve.size() + " points");
            System.out.println("📉 Drawdown Curve: " + drawdownCurve.size() + " points");
            if (!drawdownCurve.isEmpty()) {
                System.out.println("📉 Premier drawdown: " + drawdownCurve.get(0));
                System.out.println("📉 Dernier drawdown: " + drawdownCurve.get(drawdownCurve.size() - 1));
            }

            // ✅ LOGS DES TRADES POUR DIAGNOSTIC
            List<Trade> trades = engine.getTrades();
            System.out.println("📊 Nombre de trades: " + trades.size());
            if (!trades.isEmpty()) {
                Trade firstTrade = trades.get(0);
                System.out.println("📊 Premier trade - PnL: " + firstTrade.getPnL());
                System.out.println("📊 Premier trade - Entry: " + firstTrade.getEntryPrice());
                System.out.println("📊 Premier trade - Exit: " + firstTrade.getExitPrice());
            }

            // Création de la réponse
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
                baseCurrency + "/" + targetCurrency,
                executionTime,
                candles,
                baseCurrency,
                targetCurrency
            );
            
            System.out.println("=== BACKTEST TERMINÉ ===");
            System.out.println("Taux de clôture final: " + candles.get(candles.size()-1).getClose());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("=== ERREUR BACKTEST ===");
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // Endpoint pour tester l'API
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getApiStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("currencyApiAvailable", marketDataService.isApiAvailable());
        
        if (marketDataService.isApiAvailable()) {
            Double currentRate = marketDataService.getCurrentRate("EUR", "USD");
            status.put("eurusdCurrentRate", currentRate);
        }
        
        return ResponseEntity.ok(status);
    }
    
    // Endpoint pour récupérer les données sans backtest
    @GetMapping("/data")
    public ResponseEntity<List<Candle>> getData(
        @RequestParam(defaultValue = "EUR") String base,
        @RequestParam(defaultValue = "USD") String target,
        @RequestParam(defaultValue = "2024-01-01") String startDate,
        @RequestParam(defaultValue = "2024-12-31") String endDate
    ) {
        try {
            List<Candle> candles = marketDataService.getHistoricalData(base, target, startDate, endDate);
            return ResponseEntity.ok(candles);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    private List<Double> calculateDrawdownCurve(List<Double> equityCurve) {
        List<Double> drawdowns = new ArrayList<>();
        if (equityCurve == null || equityCurve.isEmpty()) return drawdowns;
        
        double peak = equityCurve.get(0);
        for (double equity : equityCurve) {
            if (equity > peak) peak = equity;
            drawdowns.add((peak - equity) / peak * 100);
        }
        return drawdowns;
    }
}