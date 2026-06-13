package ma.pfa.pfa_backend.engine;

public class Position {
    private double entryPrice;
    private double size;
    private String entryTimestamp;
    private double stopLoss;
    private double takeProfit;
    private String type;
    
    public Position(double entryPrice, double size, String entryTimestamp, double stopLoss, double takeProfit, String type) {
        this.entryPrice = entryPrice;
        this.size = size;
        this.entryTimestamp = entryTimestamp;
        this.stopLoss = stopLoss;
        this.takeProfit = takeProfit;
        this.type = type;
    }
    
    public double getEntryPrice() { return entryPrice; }
    public double getSize() { return size; }
    public String getEntryTimestamp() { return entryTimestamp; }
    public double getStopLoss() { return stopLoss; }
    public double getTakeProfit() { return takeProfit; }
    public String getType() { return type; }
    
    public double getUnrealizedPnL(double currentPrice) {
        if (type.equals("LONG")) {
            return (currentPrice - entryPrice) * size;
        } else {
            return (entryPrice - currentPrice) * size;
        }
    }
}