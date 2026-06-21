// src/main/java/ma/pfa/pfa_backend/controller/BacktestResponse.java
package ma.pfa.pfa_backend.controller;

import ma.pfa.pfa_backend.engine.Candle;
import ma.pfa.pfa_backend.engine.Trade;
import java.util.ArrayList;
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
    private String baseCurrency;
    private String targetCurrency;
    // ✅ AJOUTER LES CHAMPS
    private String startDate;
    private String endDate;

    // ✅ CONSTRUCTEUR AVEC 16 PARAMÈTRES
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
        List<Candle> candles,
        String baseCurrency,
        String targetCurrency,
        String startDate,
        String endDate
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
        this.baseCurrency = baseCurrency;
        this.targetCurrency = targetCurrency;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    // Getters
    public double getTotalReturn() { return totalReturn; }
    public double getMaxDrawdown() { return maxDrawdown; }
    public double getWinRate() { return winRate; }
    public double getProfitFactor() { return profitFactor; }
    public double getFinalCapital() { return finalCapital; }
    public int getTotalTrades() { return totalTrades; }
    public List<Double> getEquityCurve() { return equityCurve != null ? equityCurve : new ArrayList<>(); }
    public List<Double> getDrawdownCurve() { return drawdownCurve != null ? drawdownCurve : new ArrayList<>(); }
    public List<Trade> getTrades() { return trades != null ? trades : new ArrayList<>(); }
    public String getStrategyName() { return strategyName; }
    public long getExecutionTimeMs() { return executionTimeMs; }
    public List<Candle> getCandles() { return candles != null ? candles : new ArrayList<>(); }
    public String getBaseCurrency() { return baseCurrency; }
    public String getTargetCurrency() { return targetCurrency; }
    public String getStartDate() { return startDate; }
    public String getEndDate() { return endDate; }
}