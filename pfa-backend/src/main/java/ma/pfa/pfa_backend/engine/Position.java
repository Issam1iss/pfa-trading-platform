package ma.pfa.pfa_backend.engine;

public class Position {
    private double entryPrice;
    private String entryTimestamp;
    private String type;
    private double stopLoss;
    private double takeProfit;
    private double positionSize;
    private double highestPrice;
    private double lowestPrice;

    public Position(double entryPrice, String entryTimestamp, String type,
                    double stopLoss, double takeProfit, double positionSize) {
        this.entryPrice = entryPrice;
        this.entryTimestamp = entryTimestamp;
        this.type = type;
        this.stopLoss = stopLoss;
        this.takeProfit = takeProfit;
        this.positionSize = positionSize;
        this.highestPrice = entryPrice;
        this.lowestPrice = entryPrice;
    }

    public double getUnrealizedPnL(double currentPrice) {
        if (type.equals("LONG")) {
            return (currentPrice - entryPrice) * positionSize;
        } else {
            return (entryPrice - currentPrice) * positionSize;
        }
    }

    // Getters
    public double getEntryPrice() { return entryPrice; }
    public String getEntryTimestamp() { return entryTimestamp; }
    public String getType() { return type; }
    public double getStopLoss() { return stopLoss; }
    public double getTakeProfit() { return takeProfit; }
    public double getPositionSize() { return positionSize; }
    public double getHighestPrice() { return highestPrice; }
    public double getLowestPrice() { return lowestPrice; }

    // Setters
    public void setHighestPrice(double highestPrice) { this.highestPrice = highestPrice; }
    public void setLowestPrice(double lowestPrice) { this.lowestPrice = lowestPrice; }
}