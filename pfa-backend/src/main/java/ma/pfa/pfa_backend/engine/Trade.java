package ma.pfa.pfa_backend.engine;

public class Trade {
    private double entryPrice;
    private double exitPrice;
    private String entryTimestamp;
    private String exitTimestamp;
    private double positionSize;
    private double pnl;
    private double returnPercentage;
    private String type;
    private String reason;

    public Trade(double entryPrice, double exitPrice, String entryTimestamp,
                 String exitTimestamp, double positionSize, double pnl,
                 double returnPercentage, String type, String reason) {
        this.entryPrice = entryPrice;
        this.exitPrice = exitPrice;
        this.entryTimestamp = entryTimestamp;
        this.exitTimestamp = exitTimestamp;
        this.positionSize = positionSize;
        this.pnl = pnl;
        this.returnPercentage = returnPercentage;
        this.type = type;
        this.reason = reason;
    }

    // Getters
    public double getEntryPrice() { return entryPrice; }
    public double getExitPrice() { return exitPrice; }
    public String getEntryTimestamp() { return entryTimestamp; }
    public String getExitTimestamp() { return exitTimestamp; }
    public double getPositionSize() { return positionSize; }
    public double getPnL() { return pnl; }
    public double getReturnPercentage() { return returnPercentage; }
    public String getType() { return type; }
    public String getReason() { return reason; }

    // Setters
    public void setEntryPrice(double entryPrice) { this.entryPrice = entryPrice; }
    public void setExitPrice(double exitPrice) { this.exitPrice = exitPrice; }
    public void setEntryTimestamp(String entryTimestamp) { this.entryTimestamp = entryTimestamp; }
    public void setExitTimestamp(String exitTimestamp) { this.exitTimestamp = exitTimestamp; }
    public void setPositionSize(double positionSize) { this.positionSize = positionSize; }
    public void setPnL(double pnl) { this.pnl = pnl; }
    public void setReturnPercentage(double returnPercentage) { this.returnPercentage = returnPercentage; }
    public void setType(String type) { this.type = type; }
    public void setReason(String reason) { this.reason = reason; }
}