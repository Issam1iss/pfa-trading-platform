package ma.pfa.pfa_backend.controller;

import ma.pfa.pfa_backend.engine.Candle;
import ma.pfa.pfa_backend.engine.Trade;
import java.util.List;

public class BacktestResponse {
    private double totalReturn;
    private double maxDrawdown;
    private double winRate;
    private double profitFactor;
    private double finalCapital;
    private int totalTrades;
    private List<Double> equityCurve;
    private List<Double> drawdownCurve;
    private List<Trade> trades;
    private String strategyName;
    private long executionTimeMs;
    private List<Candle> candles;

    public BacktestResponse(
        double totalReturn,
        double maxDrawdown,
        double winRate,
        double profitFactor,
        double finalCapital,
        int totalTrades,
        List<Double> equityCurve,
        List<Double> drawdownCurve,
        List<Trade> trades,
        String strategyName,
        long executionTimeMs,
        List<Candle> candles
    ) {
        this.totalReturn = totalReturn;
        this.maxDrawdown = maxDrawdown;
        this.winRate = winRate;
        this.profitFactor = profitFactor;
        this.finalCapital = finalCapital;
        this.totalTrades = totalTrades;
        this.equityCurve = equityCurve;
        this.drawdownCurve = drawdownCurve;
        this.trades = trades;
        this.strategyName = strategyName;
        this.executionTimeMs = executionTimeMs;
        this.candles = candles;
    }

    // Getters
    public double getTotalReturn() { return totalReturn; }
    public double getMaxDrawdown() { return maxDrawdown; }
    public double getWinRate() { return winRate; }
    public double getProfitFactor() { return profitFactor; }
    public double getFinalCapital() { return finalCapital; }
    public int getTotalTrades() { return totalTrades; }
    public List<Double> getEquityCurve() { return equityCurve; }
    public List<Double> getDrawdownCurve() { return drawdownCurve; }
    public List<Trade> getTrades() { return trades; }
    public String getStrategyName() { return strategyName; }
    public long getExecutionTimeMs() { return executionTimeMs; }
    public List<Candle> getCandles() { return candles; }
}