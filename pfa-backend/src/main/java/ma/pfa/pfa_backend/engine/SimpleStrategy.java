package ma.pfa.pfa_backend.engine;

import java.util.List;

public class SimpleStrategy implements Strategy {
    private int fastPeriod;
    private int slowPeriod;
    private double stopLoss;
    private double takeProfit;
    private String indicatorType;
    
    // Constructeur par défaut
    public SimpleStrategy() {
        this.fastPeriod = 5;
        this.slowPeriod = 20;
        this.stopLoss = 0.02;    // 2%
        this.takeProfit = 0.04;  // 4%
        this.indicatorType = "SMA";
    }
    
    // Constructeur complet
    public SimpleStrategy(int fastPeriod, int slowPeriod, double stopLoss, double takeProfit) {
        this.fastPeriod = fastPeriod;
        this.slowPeriod = slowPeriod;
        this.stopLoss = stopLoss;
        this.takeProfit = takeProfit;
        this.indicatorType = "SMA";
    }
    
    // Constructeur avec type d'indicateur
    public SimpleStrategy(int fastPeriod, int slowPeriod, double stopLoss, double takeProfit, String indicatorType) {
        this.fastPeriod = fastPeriod;
        this.slowPeriod = slowPeriod;
        this.stopLoss = stopLoss;
        this.takeProfit = takeProfit;
        this.indicatorType = indicatorType;
    }
    
    @Override
    public Signal generateSignal(List<Candle> candles, int currentIndex) {
        // Vérifier qu'on a assez de données
        if (currentIndex < slowPeriod + 1) {
            return Signal.HOLD;
        }
        
        double fastValue, slowValue, prevFastValue, prevSlowValue;
        
        // Calculer les indicateurs selon le type
        switch (indicatorType) {
            case "EMA":
                fastValue = Indicator.ema(candles, fastPeriod, currentIndex);
                slowValue = Indicator.ema(candles, slowPeriod, currentIndex);
                prevFastValue = Indicator.ema(candles, fastPeriod, currentIndex - 1);
                prevSlowValue = Indicator.ema(candles, slowPeriod, currentIndex - 1);
                break;
            case "RSI":
                // Pour RSI, on utilise une approche différente
                double rsi = Indicator.rsi(candles, fastPeriod, currentIndex);
                if (rsi < 30 && rsi > 25) return Signal.BUY;
                if (rsi > 70 && rsi < 75) return Signal.SELL;
                return Signal.HOLD;
            default: // SMA
                fastValue = Indicator.sma(candles, fastPeriod, currentIndex);
                slowValue = Indicator.sma(candles, slowPeriod, currentIndex);
                prevFastValue = Indicator.sma(candles, fastPeriod, currentIndex - 1);
                prevSlowValue = Indicator.sma(candles, slowPeriod, currentIndex - 1);
                break;
        }
        
        // Logique de croisement
        // Signal BUY: la moyenne rapide croise au-dessus de la lente
        if (prevFastValue <= prevSlowValue && fastValue > slowValue) {
            return Signal.BUY;
        }
        // Signal SELL: la moyenne rapide croise en dessous de la lente
        else if (prevFastValue >= prevSlowValue && fastValue < slowValue) {
            return Signal.SELL;
        }
        
        return Signal.HOLD;
    }
    
    @Override
    public double getStopLoss() {
        return stopLoss;
    }
    
    @Override
    public double getTakeProfit() {
        return takeProfit;
    }
    
    // Setters pour configuration dynamique
    public void setFastPeriod(int fastPeriod) { this.fastPeriod = fastPeriod; }
    public void setSlowPeriod(int slowPeriod) { this.slowPeriod = slowPeriod; }
    public void setStopLoss(double stopLoss) { this.stopLoss = stopLoss; }
    public void setTakeProfit(double takeProfit) { this.takeProfit = takeProfit; }
    public void setIndicatorType(String indicatorType) { this.indicatorType = indicatorType; }
    
    // Getters
    public int getFastPeriod() { return fastPeriod; }
    public int getSlowPeriod() { return slowPeriod; }
    public String getIndicatorType() { return indicatorType; }
}