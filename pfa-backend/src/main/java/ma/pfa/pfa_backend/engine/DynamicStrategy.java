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
    private double stopLoss = 0.02;
    private double takeProfit = 0.04;
    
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
        }
        
        // Trouver les indicateurs (les deux premiers)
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
        
        // Vérifier les conditions
        boolean conditionMet = checkCondition();
        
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
        Map<String, Object> data = (Map<String, Object>) node.get("data");
        String indicatorType = (String) data.get("type");
        int period = data.containsKey("period") ? ((Number) data.get("period")).intValue() : 14;
        
        double value = 0;
        switch (indicatorType) {
            case "SMA":
                value = Indicator.sma(candles, period, currentIndex);
                break;
            case "EMA":
                value = Indicator.ema(candles, period, currentIndex);
                break;
            case "RSI":
                value = Indicator.rsi(candles, period, currentIndex);
                break;
        }
        indicatorValues.put(nodeId, value);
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
        
        // Appliquer l'opérateur de condition
        switch (conditionOperator) {
            case ">":
                return leftValue > rightValue;
            case "<":
                return leftValue < rightValue;
            case "cross_over":
                // Pour simplifier, on retourne vrai quand left > right
                return leftValue > rightValue;
            case "cross_under":
                return leftValue < rightValue;
            default:
                return false;
        }
    }
    
    @Override
    public double getStopLoss() { return stopLoss; }
    
    @Override
    public double getTakeProfit() { return takeProfit; }
}