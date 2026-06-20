package ma.pfa.pfa_backend.engine;

import java.util.*;

public class BacktestEngine {
    private List<Candle> candles;
    private Strategy strategy;
    private double initialCapital;
    private double currentCapital;
    private double commission;
    private double slippage;
    private double positionSize;
    private Position currentPosition;
    private List<Trade> trades;
    private List<Double> equityCurve;
    private List<Double> drawdownCurve;
    private List<String> logs;
    private double maxDrawdown;
    private String baseCurrency;
    private String targetCurrency;

    public BacktestEngine(double initialCapital, double commission, double slippage, double positionSize) {
        this.initialCapital = initialCapital;
        this.currentCapital = initialCapital;
        this.commission = commission;
        this.slippage = slippage;
        this.positionSize = positionSize;
        this.trades = new ArrayList<>();
        this.equityCurve = new ArrayList<>();
        this.drawdownCurve = new ArrayList<>();
        this.logs = new ArrayList<>();
        this.maxDrawdown = 0;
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
        System.out.println("Commission: " + commission);
        System.out.println("Slippage: " + slippage);
        System.out.println();

        // Parcourir les bougies
        for (int i = 0; i < candles.size(); i++) {
            Candle candle = candles.get(i);
            double open = candle.getOpen();
            double high = candle.getHigh();
            double low = candle.getLow();
            double close = candle.getClose();

            // Vérifier si la position doit être fermée
            boolean closed = false;
            double exitPrice = close;
            String exitReason = "";

            if (currentPosition != null) {
                // Vérifier les conditions de sortie
                if (strategy instanceof DynamicStrategy) {
                    DynamicStrategy dynStrategy = (DynamicStrategy) strategy;
                    if (dynStrategy.shouldClosePosition(currentPosition, close, candle.getTimestamp())) {
                        closed = true;
                        exitPrice = close;
                        exitReason = "CONDITION DE SORTIE";
                        dynStrategy.resetTrailingStop();
                    }
                }

                // Stop Loss
                if (!closed) {
                    if (currentPosition.getType().equals("LONG")) {
                        if (low <= currentPosition.getStopLoss()) {
                            closed = true;
                            exitPrice = currentPosition.getStopLoss();
                            exitReason = "STOP LOSS";
                        } else if (high >= currentPosition.getTakeProfit()) {
                            closed = true;
                            exitPrice = currentPosition.getTakeProfit();
                            exitReason = "TAKE PROFIT";
                        }
                    } else {
                        if (high >= currentPosition.getStopLoss()) {
                            closed = true;
                            exitPrice = currentPosition.getStopLoss();
                            exitReason = "STOP LOSS";
                        } else if (low <= currentPosition.getTakeProfit()) {
                            closed = true;
                            exitPrice = currentPosition.getTakeProfit();
                            exitReason = "TAKE PROFIT";
                        }
                    }
                }

                // Signaux de sortie
                if (!closed) {
                    Signal signal = strategy.generateSignal(candles, i);
                    if (signal == Signal.SELL && currentPosition.getType().equals("LONG")) {
                        closed = true;
                        exitPrice = close;
                        exitReason = "SELL SIGNAL";
                    } else if (signal == Signal.BUY && currentPosition.getType().equals("SHORT")) {
                        closed = true;
                        exitPrice = close;
                        exitReason = "BUY SIGNAL";
                    }
                }

                if (closed) {
                    closePosition(exitPrice, candle, exitReason);
                }
            }

            // Signaux d'entrée
            if (currentPosition == null) {
                Signal signal = strategy.generateSignal(candles, i);

                if (signal == Signal.BUY) {
                    double entryPrice = open;
                    double stopLoss = entryPrice * (1 - strategy.getStopLoss());
                    double takeProfit = entryPrice * (1 + strategy.getTakeProfit());
                    currentPosition = new Position(
                        entryPrice,
                        candle.getTimestamp(),
                        "LONG",
                        stopLoss,
                        takeProfit,
                        positionSize
                    );
                    logs.add("[" + candle.getTimestamp() + "] BUY at " + String.format("%.5f", entryPrice));
                } else if (signal == Signal.SELL) {
                    double entryPrice = open;
                    double stopLoss = entryPrice * (1 + strategy.getStopLoss());
                    double takeProfit = entryPrice * (1 - strategy.getTakeProfit());
                    currentPosition = new Position(
                        entryPrice,
                        candle.getTimestamp(),
                        "SHORT",
                        stopLoss,
                        takeProfit,
                        positionSize
                    );
                    logs.add("[" + candle.getTimestamp() + "] SELL at " + String.format("%.5f", entryPrice));
                }
            }

            // ✅ CALCUL DE L'ÉQUITÉ (CAPITAL VIRTUEL) À CHAQUE BOUGIE
            double equity = currentCapital;
            if (currentPosition != null) {
                double unrealizedPnL = currentPosition.getUnrealizedPnL(close);
                equity = currentCapital + unrealizedPnL;
            }
            equityCurve.add(equity);
        }

        // Fermer la position à la fin
        if (currentPosition != null) {
            double lastPrice = candles.get(candles.size() - 1).getClose();
            Candle lastCandle = candles.get(candles.size() - 1);
            closePosition(lastPrice, lastCandle, "END OF DATA");
        }

        // ✅ FORCER LE CALCUL DES DRAWDOWNS
        calculateDrawdowns();
        
        // ✅ SI DRAWDOWN VIDE, CRÉER UNE LISTE DE ZÉROS
        if (drawdownCurve == null || drawdownCurve.isEmpty()) {
            drawdownCurve = new ArrayList<>();
            for (int i = 0; i < equityCurve.size(); i++) {
                drawdownCurve.add(0.0);
            }
        }
        
        printSummary();
    }

    private void closePosition(double price, Candle candle, String reason) {
        if (currentPosition == null) return;

        // Calcul du PnL brut
        double grossPnL;
        if (currentPosition.getType().equals("LONG")) {
            grossPnL = (price - currentPosition.getEntryPrice()) * positionSize;
        } else {
            grossPnL = (currentPosition.getEntryPrice() - price) * positionSize;
        }

        // Frais
        double entrySlippage = currentPosition.getEntryPrice() * slippage * positionSize;
        double exitSlippage = price * slippage * positionSize;
        double totalFees = commission + entrySlippage + exitSlippage;

        // PnL Net
        double netPnL = grossPnL - totalFees;
        double returnPercentage = (netPnL / (currentPosition.getEntryPrice() * positionSize)) * 100;

        Trade trade = new Trade(
            currentPosition.getEntryPrice(),
            price,
            currentPosition.getEntryTimestamp(),
            candle.getTimestamp(),
            positionSize,
            netPnL,
            returnPercentage,
            currentPosition.getType(),
            reason
        );

        trades.add(trade);
        currentCapital += netPnL;

        logs.add("[" + candle.getTimestamp() + "] " + reason +
            " - Exit: " + String.format("%.5f", price) +
            " | PnL Brut: " + String.format("%.2f", grossPnL) +
            " | Frais: " + String.format("%.2f", totalFees) +
            " | PnL Net: " + String.format("%.2f", netPnL) +
            " (" + String.format("%.2f", returnPercentage) + "%)");

        System.out.println("[" + candle.getTimestamp() + "] " + reason +
            " - Exit: " + String.format("%.5f", price) +
            " | PnL Brut: " + String.format("%.2f", grossPnL) +
            " | Frais: " + String.format("%.2f", totalFees) +
            " | PnL Net: " + String.format("%.2f", netPnL) +
            " (" + String.format("%.2f", returnPercentage) + "%)");

        currentPosition = null;
    }

    private void calculateDrawdowns() {
        if (equityCurve == null || equityCurve.isEmpty()) {
            drawdownCurve = new ArrayList<>();
            return;
        }

        drawdownCurve = new ArrayList<>();
        double peak = equityCurve.get(0);

        for (double equity : equityCurve) {
            if (equity > peak) {
                peak = equity;
            }
            double drawdown = (peak - equity) / peak * 100;
            drawdownCurve.add(Math.max(0, drawdown));
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        }

        System.out.println("📉 Drawdown calculé: " + drawdownCurve.size() + " valeurs");
        System.out.println("📉 Max Drawdown: " + maxDrawdown + "%");
    }

    private void printSummary() {
        System.out.println("\n=== RÉSUMÉ DU BACKTEST ===");
        System.out.println("Trades exécutés: " + trades.size());
        System.out.println("Capital final: " + String.format("%.2f", currentCapital));
        System.out.println("Rendement total: " + String.format("%.2f", getTotalReturn() * 100) + "%");
        System.out.println("Drawdown max: " + String.format("%.2f", getMaxDrawdown() * 100) + "%");
        System.out.println("Win rate: " + String.format("%.2f", getWinRate() * 100) + "%");
        System.out.println("Profit factor: " + (getProfitFactor() == Double.POSITIVE_INFINITY ? "∞" : String.format("%.2f", getProfitFactor())));
        System.out.println("\n=== LOGS DÉTAILLÉS ===");
        for (String log : logs) {
            System.out.println(log);
        }
    }

    public double getTotalReturn() {
        return (currentCapital - initialCapital) / initialCapital;
    }

    public double getMaxDrawdown() {
        return maxDrawdown / 100;
    }

    public double getWinRate() {
        if (trades.isEmpty()) return 0;
        long wins = trades.stream().filter(t -> t.getPnL() > 0.001).count();
        return (double) wins / trades.size();
    }

    public double getProfitFactor() {
        if (trades.isEmpty()) return 0;
        double grossProfit = trades.stream()
            .filter(t -> t.getPnL() > 0.001)
            .mapToDouble(Trade::getPnL)
            .sum();
        double grossLoss = Math.abs(trades.stream()
            .filter(t -> t.getPnL() < -0.001)
            .mapToDouble(Trade::getPnL)
            .sum());
        if (grossLoss == 0) {
            return grossProfit > 0 ? Double.POSITIVE_INFINITY : 0;
        }
        return grossProfit / grossLoss;
    }

    public double getCurrentCapital() { return currentCapital; }
    public List<Trade> getTrades() { return trades; }
    public List<Double> getEquityCurve() { 
        if (equityCurve == null) return new ArrayList<>();
        return equityCurve; 
    }
    public List<Double> getDrawdownCurve() { 
        if (drawdownCurve == null || drawdownCurve.isEmpty()) {
            List<Double> defaultDrawdown = new ArrayList<>();
            for (int i = 0; i < equityCurve.size(); i++) {
                defaultDrawdown.add(0.0);
            }
            return defaultDrawdown;
        }
        return drawdownCurve; 
    }
}