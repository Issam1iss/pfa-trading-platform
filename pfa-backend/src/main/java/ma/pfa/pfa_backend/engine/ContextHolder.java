package ma.pfa.pfa_backend.engine;

import java.util.concurrent.ConcurrentHashMap;

public class ContextHolder {
    private static final ConcurrentHashMap<String, Double> values = new ConcurrentHashMap<>();
    
    public static void setValue(String key, double value) {
        values.put(key, value);
    }
    
    public static Double getValue(String key) {
        return values.get(key);
    }
    
    public static void clear() {
        values.clear();
    }
}