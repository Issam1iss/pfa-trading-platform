package ma.pfa.pfa_backend.engine;

import java.util.*;

public class DynamicStrategy implements Strategy {
    private List<String> executionOrder;
    private Map<String, Map<String, Object>> nodeMap;
    private Map<String, Double> indicatorValues;
    private String conditionOperator;
    private String leftIndicatorId;
    private String rightIndicatorId;
    private String actionType;
    private boolean hasBuyAction = false;
    private boolean hasSellAction = false;
    
    // Paramètres de sortie (Stop Loss, Take Profit, Trailing Stop)
    private double stopLoss = 0.02;      // 2% par défaut
    private double takeProfit = 0.04;    // 4% par défaut
    private double trailingStop = 0.01;   // 1% par défaut
    private String exitType = "both";     // stop_loss, take_profit, both, trailing_stop
    private double highestPrice = 0;      // Pour le trailing stop
    private double lowestPrice = 0;       // Pour le trailing stop (short)
    
    // Paramètres des indicateurs
    private Map<String, Map<String, Object>> indicatorParams = new HashMap<>();
    
    // Variables pour les croisements
    private double previousLeftValue = 0;
    private double previousRightValue = 0;
    private boolean firstCalculation = true;
    
    public DynamicStrategy(List<String> executionOrder, Map<String, Map<String, Object>> nodeMap) {
        this.executionOrder = executionOrder;
        this.nodeMap = nodeMap;
        this.indicatorValues = new HashMap<>();
        
        // Analyser la stratégie une fois au démarrage
        parseStrategy();
    }
    
    private void parseStrategy() {
        System.out.println("=== ANALYSE DE LA STRATÉGIE ===");
        
        for (String nodeId : executionOrder) {
            Map<String, Object> node = nodeMap.get(nodeId);
            String type = (String) node.get("type");
            Map<String, Object> data = (Map<String, Object>) node.get("data");
            
            if ("condition".equals(type)) {
                conditionOperator = (String) data.get("operator");
                System.out.println("Condition trouvée: " + conditionOperator);
            }
            
            if ("action".equals(type)) {
                String action = (String) data.get("action");
                if ("BUY".equals(action)) {
                    hasBuyAction = true;
                    System.out.println("Action BUY trouvée");
                } else if ("SELL".equals(action)) {
                    hasSellAction = true;
                    System.out.println("Action SELL trouvée");
                }
            }
            
            if ("exit".equals(type)) {
                exitType = (String) data.getOrDefault("exitType", "both");
                if (data.containsKey("stopLossPct")) {
                    stopLoss = ((Number) data.get("stopLossPct")).doubleValue() / 100.0;
                }
                if (data.containsKey("takeProfitPct")) {
                    takeProfit = ((Number) data.get("takeProfitPct")).doubleValue() / 100.0;
                }
                if (data.containsKey("trailingDistance")) {
                    trailingStop = ((Number) data.get("trailingDistance")).doubleValue() / 100.0;
                }
                System.out.println("Condition de sortie: " + exitType);
                System.out.println("  Stop Loss: " + (stopLoss * 100) + "%");
                System.out.println("  Take Profit: " + (takeProfit * 100) + "%");
                System.out.println("  Trailing Stop: " + (trailingStop * 100) + "%");
            }
            
            if ("indicator".equals(type)) {
                // Stocker les paramètres des indicateurs
                Map<String, Object> params = new HashMap<>();
                params.put("type", data.get("type"));
                params.put("period", data.getOrDefault("period", 14));
                params.put("source", data.getOrDefault("source", "close"));
                params.put("smaType", data.getOrDefault("smaType", "simple"));
                if (data.containsKey("rsiLevels")) {
                    params.put("rsiLevels", data.get("rsiLevels"));
                }
                indicatorParams.put(nodeId, params);
                System.out.println("Indicateur trouvé: " + data.get("type") + " (période: " + params.get("period") + ")");
            }
        }
        
        // Trouver les indicateurs pour la condition
        List<String> indicatorIds = new ArrayList<>();
        for (String nodeId : executionOrder) {
            Map<String, Object> node = nodeMap.get(nodeId);
            if ("indicator".equals(node.get("type"))) {
                indicatorIds.add(nodeId);
            }
        }
        
        if (indicatorIds.size() >= 2) {
            leftIndicatorId = indicatorIds.get(0);
            rightIndicatorId = indicatorIds.get(1);
            System.out.println("Indicateur gauche: " + leftIndicatorId);
            System.out.println("Indicateur droit: " + rightIndicatorId);
        } else if (indicatorIds.size() == 1) {
            leftIndicatorId = indicatorIds.get(0);
            rightIndicatorId = indicatorIds.get(0);
            System.out.println("Un seul indicateur trouvé, il sera comparé à lui-même");
        }
    }
    
    @Override
    public Signal generateSignal(List<Candle> candles, int currentIndex) {
        // Calculer tous les indicateurs
        for (String nodeId : executionOrder) {
            Map<String, Object> node = nodeMap.get(nodeId);
            if ("indicator".equals(node.get("type"))) {
                computeIndicator(nodeId, node, candles, currentIndex);
            }
        }
        
        // Vérifier les conditions (avec gestion des croisements)
        boolean conditionMet = checkConditionWithCross(candles, currentIndex);
        
        // Générer le signal
        if (conditionMet && hasBuyAction) {
            System.out.println(">>> SIGNAL BUY généré à l'index " + currentIndex);
            return Signal.BUY;
        }
        if (conditionMet && hasSellAction) {
            System.out.println(">>> SIGNAL SELL généré à l'index " + currentIndex);
            return Signal.SELL;
        }
        
        return Signal.HOLD;
    }
    
    private void computeIndicator(String nodeId, Map<String, Object> node, List<Candle> candles, int currentIndex) {
        Map<String, Object> params = indicatorParams.get(nodeId);
        if (params == null) return;
        
        String indicatorType = (String) params.get("type");
        int period = ((Number) params.get("period")).intValue();
        String source = (String) params.getOrDefault("source", "close");
        
        double value = 0;
        switch (indicatorType) {
            case "SMA":
                // ✅ Utilise Indicator.sma() avec source
                value = Indicator.sma(candles, period, currentIndex, source);
                break;
            case "EMA":
                // ✅ Utilise Indicator.ema() avec source
                value = Indicator.ema(candles, period, currentIndex, source);
                break;
            case "RSI":
                // ✅ Utilise Indicator.rsi() avec source
                value = Indicator.rsi(candles, period, currentIndex, source);
                break;
            case "MACD":
                // ✅ Utilise calculateMACD() avec source
                value = calculateMACD(candles, currentIndex, source);
                break;
            case "BB":
                // ✅ Utilise calculateBollingerBands() avec source
                value = calculateBollingerBands(candles, period, currentIndex, source);
                break;
            default:
                value = Indicator.sma(candles, period, currentIndex, source);
        }
        
        // Stocker la valeur précédente pour les croisements
        if (currentIndex > 0 && indicatorValues.containsKey(nodeId)) {
            previousValues.put(nodeId, indicatorValues.get(nodeId));
        }
        
        indicatorValues.put(nodeId, value);
    }
    
    // ✅ MACD avec source
    private double calculateMACD(List<Candle> candles, int currentIndex, String source) {
        double ema12 = Indicator.ema(candles, 12, currentIndex, source);
        double ema26 = Indicator.ema(candles, 26, currentIndex, source);
        return ema12 - ema26;
    }
    
    // ✅ Bollinger Bands avec source
    private double calculateBollingerBands(List<Candle> candles, int period, int currentIndex, String source) {
        // Retourne la bande du milieu (SMA)
        return Indicator.sma(candles, period, currentIndex, source);
    }
    
    // ✅ Méthode utilitaire pour récupérer le prix selon la source
    private double getPriceBySource(Candle candle, String source) {
        switch (source) {
            case "open": return candle.getOpen();
            case "high": return candle.getHigh();
            case "low": return candle.getLow();
            case "hl2": return (candle.getHigh() + candle.getLow()) / 2;
            case "hlc3": return (candle.getHigh() + candle.getLow() + candle.getClose()) / 3;
            default: return candle.getClose();
        }
    }
    
    // ✅ Map pour stocker les valeurs précédentes des indicateurs
    private Map<String, Double> previousValues = new HashMap<>();
    
    private boolean checkConditionWithCross(List<Candle> candles, int currentIndex) {
        if (leftIndicatorId == null || rightIndicatorId == null) {
            return false;
        }
        
        Double currentLeft = indicatorValues.get(leftIndicatorId);
        Double currentRight = indicatorValues.get(rightIndicatorId);
        
        if (currentLeft == null || currentRight == null) {
            return false;
        }
        
        // Gestion des croisements
        if ("cross_over".equals(conditionOperator)) {
            Double prevLeft = previousValues.get(leftIndicatorId);
            Double prevRight = previousValues.get(rightIndicatorId);
            if (prevLeft == null || prevRight == null) {
                previousValues.put(leftIndicatorId, currentLeft);
                previousValues.put(rightIndicatorId, currentRight);
                return false;
            }
            if (prevLeft <= prevRight && currentLeft > currentRight) {
                previousValues.put(leftIndicatorId, currentLeft);
                previousValues.put(rightIndicatorId, currentRight);
                return true;
            }
            previousValues.put(leftIndicatorId, currentLeft);
            previousValues.put(rightIndicatorId, currentRight);
            return false;
        }
        
        if ("cross_under".equals(conditionOperator)) {
            Double prevLeft = previousValues.get(leftIndicatorId);
            Double prevRight = previousValues.get(rightIndicatorId);
            if (prevLeft == null || prevRight == null) {
                previousValues.put(leftIndicatorId, currentLeft);
                previousValues.put(rightIndicatorId, currentRight);
                return false;
            }
            if (prevLeft >= prevRight && currentLeft < currentRight) {
                previousValues.put(leftIndicatorId, currentLeft);
                previousValues.put(rightIndicatorId, currentRight);
                return true;
            }
            previousValues.put(leftIndicatorId, currentLeft);
            previousValues.put(rightIndicatorId, currentRight);
            return false;
        }
        
        // Opérateurs standards
        switch (conditionOperator) {
            case ">": return currentLeft > currentRight;
            case "<": return currentLeft < currentRight;
            case ">=": return currentLeft >= currentRight;
            case "<=": return currentLeft <= currentRight;
            case "==": return Math.abs(currentLeft - currentRight) < 0.0001;
            default: return false;
        }
    }
    
    private boolean checkCondition() {
        if (leftIndicatorId == null || rightIndicatorId == null) {
            return false;
        }
        
        Double leftValue = indicatorValues.get(leftIndicatorId);
        Double rightValue = indicatorValues.get(rightIndicatorId);
        
        if (leftValue == null || rightValue == null) {
            return false;
        }
        
        switch (conditionOperator) {
            case ">": return leftValue > rightValue;
            case "<": return leftValue < rightValue;
            case ">=": return leftValue >= rightValue;
            case "<=": return leftValue <= rightValue;
            case "cross_over": return leftValue > rightValue;
            case "cross_under": return leftValue < rightValue;
            default: return false;
        }
    }
    
    // Méthode pour vérifier si une position doit être fermée (à utiliser dans BacktestEngine)
    public boolean shouldClosePosition(Position position, double currentPrice, String timestamp) {
        if (position == null) return false;
        
        double entryPrice = position.getEntryPrice();
        double pnlPercent = position.getType().equals("LONG") 
            ? (currentPrice - entryPrice) / entryPrice 
            : (entryPrice - currentPrice) / entryPrice;
        
        // Trailing Stop
        if ("trailing_stop".equals(exitType)) {
            if (position.getType().equals("LONG")) {
                if (currentPrice > highestPrice) {
                    highestPrice = currentPrice;
                }
                double trailingStopPrice = highestPrice * (1 - trailingStop);
                if (currentPrice <= trailingStopPrice) {
                    System.out.println("[" + timestamp + "] TRAILING STOP déclenché");
                    return true;
                }
            } else {
                if (currentPrice < lowestPrice || lowestPrice == 0) {
                    lowestPrice = currentPrice;
                }
                double trailingStopPrice = lowestPrice * (1 + trailingStop);
                if (currentPrice >= trailingStopPrice) {
                    System.out.println("[" + timestamp + "] TRAILING STOP déclenché");
                    return true;
                }
            }
        }
        
        // Stop Loss
        if (("stop_loss".equals(exitType) || "both".equals(exitType)) && pnlPercent <= -stopLoss) {
            System.out.println("[" + timestamp + "] STOP LOSS déclenché (PnL: " + String.format("%.2f%%", pnlPercent * 100) + ")");
            return true;
        }
        
        // Take Profit
        if (("take_profit".equals(exitType) || "both".equals(exitType)) && pnlPercent >= takeProfit) {
            System.out.println("[" + timestamp + "] TAKE PROFIT déclenché (PnL: " + String.format("%.2f%%", pnlPercent * 100) + ")");
            return true;
        }
        
        return false;
    }
    
    public void resetTrailingStop() {
        highestPrice = 0;
        lowestPrice = 0;
    }
    
    @Override
    public double getStopLoss() { return stopLoss; }
    
    @Override
    public double getTakeProfit() { return takeProfit; }
    
    public String getExitType() { return exitType; }
    public double getTrailingStop() { return trailingStop; }
    
    // Getter pour les paramètres des indicateurs (utile pour l'affichage)
    public Map<String, Map<String, Object>> getIndicatorParams() { return indicatorParams; }
}