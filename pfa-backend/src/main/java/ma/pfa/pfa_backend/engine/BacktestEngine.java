package ma.pfa.pfa_backend.engine;

import java.util.ArrayList;
import java.util.List;

public class BacktestEngine {
    private double initialCapital;
    private double currentCapital;
    private double commission;
    private double slippage;
    private List<Candle> candles;
    private List<Trade> trades;
    private List<Double> equityCurve;
    private List<Double> drawdownCurve;
    private Position currentPosition;
    private Strategy strategy;
    private double positionSize;
    private List<String> logs;

    public BacktestEngine(double initialCapital, double commission, double slippage, double positionSize) {
        this.initialCapital = initialCapital;
        this.currentCapital = initialCapital;
        this.commission = commission;
        this.slippage = slippage;
        this.trades = new ArrayList<>();
        this.equityCurve = new ArrayList<>();
        this.drawdownCurve = new ArrayList<>();
        this.positionSize = positionSize;
        this.logs = new ArrayList<>();
    }

    public void loadData(List<Candle> candles) {
        this.candles = candles;
    }

    public void setStrategy(Strategy strategy) {
        this.strategy = strategy;
    }

    public void run() {
        if (candles == null || candles.isEmpty()) {
            throw new IllegalStateException("Data must be loaded before running backtest");
        }
        
        if (strategy == null) {
            throw new IllegalStateException("Strategy must be set before running backtest");
        }

        System.out.println("=== DÉBUT DU BACKTEST ===");
        System.out.println("Nombre de bougies: " + candles.size());
        System.out.println("Capital initial: " + initialCapital);
        System.out.println("Taille des positions: " + positionSize);

        for (int i = 0; i < candles.size(); i++) {
            Candle candle = candles.get(i);
            double open = candle.getOpen();
            double high = candle.getHigh();
            double low = candle.getLow();
            double close = candle.getClose();
            
            // Gestion des positions ouvertes
            if (currentPosition != null) {
                boolean closed = false;
                double exitPrice = close;
                String reason = "";
                
                // Vérifier Stop Loss et Take Profit
                if (currentPosition.getType().equals("LONG")) {
                    if (low <= currentPosition.getStopLoss()) {
                        closed = true;
                        exitPrice = currentPosition.getStopLoss();
                        reason = "STOP LOSS";
                    } else if (high >= currentPosition.getTakeProfit()) {
                        closed = true;
                        exitPrice = currentPosition.getTakeProfit();
                        reason = "TAKE PROFIT";
                    }
                } else {
                    if (high >= currentPosition.getStopLoss()) {
                        closed = true;
                        exitPrice = currentPosition.getStopLoss();
                        reason = "STOP LOSS";
                    } else if (low <= currentPosition.getTakeProfit()) {
                        closed = true;
                        exitPrice = currentPosition.getTakeProfit();
                        reason = "TAKE PROFIT";
                    }
                }
                
                // Vérifier les signaux de fermeture
                Signal signal = strategy.generateSignal(candles, i);
                if (!closed && signal == Signal.SELL && currentPosition.getType().equals("LONG")) {
                    closed = true;
                    exitPrice = close;
                    reason = "SELL SIGNAL";
                } else if (!closed && signal == Signal.BUY && currentPosition.getType().equals("SHORT")) {
                    closed = true;
                    exitPrice = close;
                    reason = "BUY SIGNAL";
                }
                
                if (closed) {
                    closePosition(exitPrice, candle, reason);
                }
            }
            
            // Générer des signaux d'entrée si pas de position
            if (currentPosition == null) {
                Signal signal = strategy.generateSignal(candles, i);
                if (signal == Signal.BUY) {
                    double entryPrice = open;
                    double stopLoss = entryPrice * (1 - strategy.getStopLoss());
                    double takeProfit = entryPrice * (1 + strategy.getTakeProfit());
                    currentPosition = new Position(entryPrice, positionSize, candle.getTimestamp(), stopLoss, takeProfit, "LONG");
                    logs.add("[" + candle.getTimestamp() + "] BUY at " + String.format("%.5f", entryPrice) + 
                             " | SL: " + String.format("%.5f", stopLoss) + " | TP: " + String.format("%.5f", takeProfit));
                } else if (signal == Signal.SELL) {
                    double entryPrice = open;
                    double stopLoss = entryPrice * (1 + strategy.getStopLoss());
                    double takeProfit = entryPrice * (1 - strategy.getTakeProfit());
                    currentPosition = new Position(entryPrice, positionSize, candle.getTimestamp(), stopLoss, takeProfit, "SHORT");
                    logs.add("[" + candle.getTimestamp() + "] SELL at " + String.format("%.5f", entryPrice) +
                             " | SL: " + String.format("%.5f", stopLoss) + " | TP: " + String.format("%.5f", takeProfit));
                }
            }
            
            // Calculer l'equity curve (capital + valeur non réalisée des positions)
            double equity = currentCapital;
            if (currentPosition != null) {
                double unrealizedPnL = currentPosition.getUnrealizedPnL(close);
                equity = currentCapital + unrealizedPnL;
            }
            equityCurve.add(equity);
        }
        
        // Fermer toute position restante à la fin
        if (currentPosition != null) {
            double lastPrice = candles.get(candles.size() - 1).getClose();
            Candle lastCandle = candles.get(candles.size() - 1);
            closePosition(lastPrice, lastCandle, "END OF DATA");
        }
        
        // Calculer les drawdowns après coup (plus précis)
        calculateDrawdowns();
        
        printSummary();
    }
    
    private void closePosition(double price, Candle candle, String reason) {
        double grossPnL;
        if (currentPosition.getType().equals("LONG")) {
            grossPnL = (price - currentPosition.getEntryPrice()) * positionSize;
        } else {
            grossPnL = (currentPosition.getEntryPrice() - price) * positionSize;
        }
        
        // Calcul des frais (commission + slippage)
        double entrySlippage = currentPosition.getEntryPrice() * slippage * positionSize;
        double exitSlippage = price * slippage * positionSize;
        double fees = commission + entrySlippage + exitSlippage;
        double netPnL = grossPnL - fees;
        
        String exitTimestamp = candle.getTimestamp();
        String entryTimestamp = currentPosition.getEntryTimestamp();
        
        logs.add("[" + exitTimestamp + "] " + reason + " - Exit: " + String.format("%.5f", price) + 
                 " | PnL: " + String.format("%.2f", netPnL) + " (" + String.format("%.2f", netPnL/positionSize*100) + "%)");
        
        Trade trade = new Trade(
            currentPosition.getEntryPrice(), 
            price, 
            entryTimestamp, 
            exitTimestamp, 
            positionSize, 
            netPnL
        );
        trades.add(trade);
        currentCapital += netPnL;
        currentPosition = null;
    }
    
    private void calculateDrawdowns() {
        drawdownCurve.clear();
        if (equityCurve.isEmpty()) return;
        
        double peak = equityCurve.get(0);
        for (double equity : equityCurve) {
            if (equity > peak) {
                peak = equity;
            }
            double drawdown = (peak - equity) / peak * 100;
            drawdownCurve.add(Math.max(0, drawdown));
        }
    }
    
    private void printSummary() {
        System.out.println("\n=== RÉSUMÉ DU BACKTEST ===");
        System.out.println("Trades exécutés: " + trades.size());
        System.out.println("Capital final: " + String.format("%.2f", currentCapital));
        System.out.println("Rendement total: " + String.format("%.2f%%", getTotalReturn() * 100));
        System.out.println("Drawdown max: " + String.format("%.2f%%", getMaxDrawdown() * 100));
        System.out.println("Win rate: " + String.format("%.2f%%", getWinRate() * 100));
        
        double pf = getProfitFactor();
        if (Double.isInfinite(pf)) {
            System.out.println("Profit factor: ∞");
        } else {
            System.out.println("Profit factor: " + String.format("%.2f", pf));
        }
        
        System.out.println("\n=== LOGS DÉTAILLÉS ===");
        for (String log : logs) {
            System.out.println(log);
        }
    }

    // Getters
    public List<Trade> getTrades() { return trades; }
    public List<Double> getEquityCurve() { return equityCurve; }
    public List<Double> getDrawdownCurve() { return drawdownCurve; }
    public List<String> getLogs() { return logs; }

    public double getTotalReturn() {
        return (currentCapital - initialCapital) / initialCapital;
    }

    public double getMaxDrawdown() {
        if (drawdownCurve.isEmpty()) return 0;
        double maxDD = 0;
        for (double dd : drawdownCurve) {
            if (dd > maxDD) maxDD = dd;
        }
        return maxDD / 100; // Retourne en décimal (0.63% -> 0.0063)
    }

    public double getWinRate() {
        if (trades.isEmpty()) return 0;
        long wins = trades.stream().filter(t -> t.getPnL() > 0).count();
        return (double) wins / trades.size();
    }

    public double getProfitFactor() {
        double grossProfit = trades.stream().filter(t -> t.getPnL() > 0).mapToDouble(Trade::getPnL).sum();
        double grossLoss = Math.abs(trades.stream().filter(t -> t.getPnL() < 0).mapToDouble(Trade::getPnL).sum());
        if (grossLoss == 0) return grossProfit > 0 ? Double.POSITIVE_INFINITY : 0;
        return grossProfit / grossLoss;
    }

    public double getCurrentCapital() { return currentCapital; }
    public double getInitialCapital() { return initialCapital; }
}