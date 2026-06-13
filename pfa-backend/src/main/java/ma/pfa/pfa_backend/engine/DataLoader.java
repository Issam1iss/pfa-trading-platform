package ma.pfa.pfa_backend.engine;


import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class DataLoader {
    public static List<Candle> loadFromCSV(String filePath) throws IOException {
        List<Candle> candles = new ArrayList<>();
        BufferedReader br = new BufferedReader(new FileReader(filePath));
        String line;
        boolean isFirstLine = true;
        
        while ((line = br.readLine()) != null) {
            if (isFirstLine) {
                isFirstLine = false;
                continue;
            }
            String[] parts = line.split(",");
            if (parts.length >= 6) {
                String timestamp = parts[0];
                double open = Double.parseDouble(parts[1].replace(",", "."));
                double high = Double.parseDouble(parts[2].replace(",", "."));
                double low = Double.parseDouble(parts[3].replace(",", "."));
                double close = Double.parseDouble(parts[4].replace(",", "."));
                double volume = Double.parseDouble(parts[5]);
                candles.add(new Candle(timestamp, open, high, low, close, volume));
            }
        }
        br.close();
        return candles;
    }
}