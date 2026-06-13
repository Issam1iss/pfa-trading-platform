package ma.pfa.pfa_backend.engine;


import java.io.IOException;
import java.util.List;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        try {
            Locale.setDefault(Locale.US);
            List<Candle> candles = DataLoader.loadFromCSV("C:\\Users\\PC\\Documents\\PFA\\pfa-backend\\EURUSD.csv");
            
            System.out.println("=== BACKTEST CONFIGURATION ===");
            System.out.println("Candles: " + candles.size());
            System.out.println("Period: " + candles.get(0).getTimestamp() + " to " + candles.get(candles.size()-1).getTimestamp());
            System.out.println("Strategy: SMA Crossover (fast=5, slow=20)");
            System.out.println("Initial Capital: 10000");
            System.out.println("Position Size: 10000 units");
            System.out.println("Commission: 1.0 per trade");
            System.out.println("Slippage: 0.01%\n");
            
            SimpleStrategy strategy = new SimpleStrategy(5, 20, 0.005, 0.01);
            BacktestEngine engine = new BacktestEngine(10000.0, 1.0, 0.0001, 10000.0);
            engine.loadData(candles);
            engine.setStrategy(strategy);
            engine.run();
            
            System.out.println("\n=== BACKTEST RESULTS ===");
            System.out.println("Total Trades: " + engine.getTrades().size());
            System.out.printf("Final Capital: %.2f%n", engine.getCurrentCapital());
            System.out.printf("Total Return: %.2f%%%n", engine.getTotalReturn() * 100);
            System.out.printf("Max Drawdown: %.2f%%%n", engine.getMaxDrawdown() * 100);
            System.out.printf("Win Rate: %.2f%%%n", engine.getWinRate() * 100);
            
            double pf = engine.getProfitFactor();
            if (Double.isInfinite(pf)) {
                System.out.println("Profit Factor: Infinity");
            } else {
                System.out.printf("Profit Factor: %.2f%n", pf);
            }
            
            System.out.println("\n=== TRADES ===");
            for (int i = 0; i < engine.getTrades().size(); i++) {
                Trade t = engine.getTrades().get(i);
                System.out.printf("%d. %s -> %s | PnL: %.2f%n", 
                    i+1, t.getEntryTimestamp(), t.getExitTimestamp(), t.getPnL());
            }
            
        } catch (IOException e) {
            System.err.println("Error: " + e.getMessage());
        }
    }
}