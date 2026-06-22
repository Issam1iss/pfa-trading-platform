package ma.pfa.pfa_backend.engine;

import java.util.List;

public class Indicator {

    // ✅ Méthode utilitaire pour récupérer le prix selon la source
    private static double getPriceBySource(Candle candle, String source) {
        switch (source) {
            case "open":
                return candle.getOpen();
            case "high":
                return candle.getHigh();
            case "low":
                return candle.getLow();
            case "hl2":
                return (candle.getHigh() + candle.getLow()) / 2.0;
            case "hlc3":
                return (candle.getHigh() + candle.getLow() + candle.getClose()) / 3.0;
            default:
                return candle.getClose();  // "close" par défaut
        }
    }

    // ✅ SMA avec source
    public static double sma(List<Candle> candles, int period, int currentIndex, String source) {
        if (currentIndex < period - 1) return 0;
        double sum = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            sum += getPriceBySource(candles.get(i), source);
        }
        return sum / period;
    }

    // ✅ SMA sans source (pour compatibilité)
    public static double sma(List<Candle> candles, int period, int currentIndex) {
        return sma(candles, period, currentIndex, "close");
    }

    // ✅ EMA avec source
    public static double ema(List<Candle> candles, int period, int currentIndex, String source) {
        if (currentIndex < 0) return 0;
        double multiplier = 2.0 / (period + 1);
        double currentPrice = getPriceBySource(candles.get(currentIndex), source);
        if (currentIndex == 0) return currentPrice;
        double previousEma = ema(candles, period, currentIndex - 1, source);
        return (currentPrice - previousEma) * multiplier + previousEma;
    }

    // ✅ EMA sans source (pour compatibilité)
    public static double ema(List<Candle> candles, int period, int currentIndex) {
        return ema(candles, period, currentIndex, "close");
    }

    // ✅ RSI avec source
    public static double rsi(List<Candle> candles, int period, int currentIndex, String source) {
        if (currentIndex < period) return 50;
        double avgGain = 0;
        double avgLoss = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            double currentPrice = getPriceBySource(candles.get(i), source);
            double previousPrice = getPriceBySource(candles.get(i - 1), source);
            double change = currentPrice - previousPrice;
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

    // ✅ RSI sans source (pour compatibilité)
    public static double rsi(List<Candle> candles, int period, int currentIndex) {
        return rsi(candles, period, currentIndex, "close");
    }

    // ✅ Standard Deviation avec source
    public static double standardDeviation(List<Candle> candles, int period, int currentIndex, String source) {
        if (currentIndex < period - 1) return 0;
        double mean = sma(candles, period, currentIndex, source);
        double sumSquaredDiff = 0;
        for (int i = currentIndex - period + 1; i <= currentIndex; i++) {
            double price = getPriceBySource(candles.get(i), source);
            double diff = price - mean;
            sumSquaredDiff += diff * diff;
        }
        return Math.sqrt(sumSquaredDiff / period);
    }

    // ✅ Standard Deviation sans source (pour compatibilité)
    public static double standardDeviation(List<Candle> candles, int period, int currentIndex) {
        return standardDeviation(candles, period, currentIndex, "close");
    }
}