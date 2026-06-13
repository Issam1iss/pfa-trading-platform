package ma.pfa.pfa_backend.engine;

import java.util.List;

public class Indicator {
    public static double sma(List<Candle> candles, int period, int currentIndex) {
        if (currentIndex < period - 1) return 0;
        double sum = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            sum += candles.get(i).getClose();
        }
        return sum / period;
    }
    
    public static double ema(List<Candle> candles, int period, int currentIndex) {
        if (currentIndex < 0) return 0;
        double multiplier = 2.0 / (period + 1);
        if (currentIndex == 0) return candles.get(0).getClose();
        double previousEma = ema(candles, period, currentIndex - 1);
        return (candles.get(currentIndex).getClose() - previousEma) * multiplier + previousEma;
    }
    
    public static double rsi(List<Candle> candles, int period, int currentIndex) {
        if (currentIndex < period) return 50;
        double avgGain = 0;
        double avgLoss = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            double change = candles.get(i).getClose() - candles.get(i-1).getClose();
            if (change > 0) {
                avgGain += change;
            } else {
                avgLoss -= change;
            }
        }
        avgGain /= period;
        avgLoss /= period;
        if (avgLoss == 0) return 100;
        double rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }
    
    public static double standardDeviation(List<Candle> candles, int period, int currentIndex) {
        if (currentIndex < period - 1) return 0;
        double mean = sma(candles, period, currentIndex);
        double sumSquaredDiff = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            double diff = candles.get(i).getClose() - mean;
            sumSquaredDiff += diff * diff;
        }
        return Math.sqrt(sumSquaredDiff / period);
    }
}