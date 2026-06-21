// src/main/java/ma/pfa/pfa_backend/controller/BacktestController.java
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
    private MarketDataService marketDataService;

    @PostMapping("/run")
    public ResponseEntity<BacktestResponse> runBacktest(@RequestBody Map<String, Object> request) {
        try {
            double initialCapital = 10000.0;
            double commission = 1.0;
            double slippage = 0.0001;
            double positionSize = 10000.0;
            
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
            
            System.out.println("=== BACKTEST CONTROLLER ===");
            System.out.println("📡 " + baseCurrency + "/" + targetCurrency);
            System.out.println("📅 " + startDate + " → " + endDate);
            
            List<Candle> candles = marketDataService.getHistoricalData(
                baseCurrency, targetCurrency, startDate, endDate
            );
            
            if (candles.isEmpty()) {
                return ResponseEntity.noContent().build();
            }
            
            System.out.println("✅ Bougies chargées: " + candles.size());
            
            BacktestEngine engine = new BacktestEngine(initialCapital, commission, slippage, positionSize);
            engine.loadData(candles);
            
            List<Map<String, Object>> nodes = (List<Map<String, Object>>) request.get("nodes");
            List<Map<String, Object>> edges = (List<Map<String, Object>>) request.get("edges");
            
            DynamicStrategy strategy = strategyBuilder.buildFromNodes(nodes, edges);
            engine.setStrategy(strategy);
            
            long startTime = System.currentTimeMillis();
            engine.run();
            long executionTime = System.currentTimeMillis() - startTime;
            
            List<Double> equityCurve = engine.getEquityCurve();
            List<Double> drawdownCurve = engine.getDrawdownCurve();
            if (drawdownCurve == null || drawdownCurve.isEmpty()) {
                drawdownCurve = new ArrayList<>();
                for (int i = 0; i < equityCurve.size(); i++) {
                    drawdownCurve.add(0.0);
                }
            }

            List<Trade> trades = engine.getTrades();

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
                targetCurrency,
                startDate,
                endDate
            );
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ ERREUR BACKTEST");
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}