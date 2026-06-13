package ma.pfa.pfa_backend.engine;

import java.util.List;

public interface Strategy {
    Signal generateSignal(List<Candle> candles, int currentIndex);
    double getStopLoss();
    double getTakeProfit();
}