package ma.pfa.pfa_backend.engine;

public class Trade {
    private double entryPrice;
    private double exitPrice;
    private String entryTimestamp;
    private String exitTimestamp;
    private double size;
    private double pnL;
    
    public Trade(double entryPrice, double exitPrice, String entryTimestamp, String exitTimestamp, double size, double pnL) {
        this.entryPrice = entryPrice;
        this.exitPrice = exitPrice;
        this.entryTimestamp = entryTimestamp;
        this.exitTimestamp = exitTimestamp;
        this.size = size;
        this.pnL = pnL;
    }
    
    public double getEntryPrice() {
        return entryPrice;
    }
    
    public double getExitPrice() {
        return exitPrice;
    }
    
    public String getEntryTimestamp() {
        return entryTimestamp;
    }
    
    public String getExitTimestamp() {
        return exitTimestamp;
    }
    
    public double getSize() {
        return size;
    }
    
    public double getPnL() {
        return pnL;
    }
}