package ma.pfa.pfa_backend.engine;

import java.io.BufferedReader;
import java.io.FileReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class DataLoader {

    /**
     * Charge les données depuis un fichier CSV (chemin physique)
     */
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
                try {
                    String timestamp = parts[0].trim();
                    double open = Double.parseDouble(parts[1].trim().replace(",", "."));
                    double high = Double.parseDouble(parts[2].trim().replace(",", "."));
                    double low = Double.parseDouble(parts[3].trim().replace(",", "."));
                    double close = Double.parseDouble(parts[4].trim().replace(",", "."));
                    double volume = Double.parseDouble(parts[5].trim());
                    candles.add(new Candle(timestamp, open, high, low, close, volume));
                } catch (NumberFormatException e) {
                    // Ignorer les lignes mal formatées
                    System.err.println("⚠️ Ligne ignorée (format invalide): " + line);
                }
            }
        }
        br.close();
        return candles;
    }

    /**
     * ✅ NOUVEAU : Charge les données depuis un InputStream (pour les fichiers dans resources/)
     */
    public static List<Candle> loadFromCSV(InputStream inputStream) throws IOException {
        List<Candle> candles = new ArrayList<>();
        BufferedReader br = new BufferedReader(new InputStreamReader(inputStream));
        String line;
        boolean isFirstLine = true;
        
        while ((line = br.readLine()) != null) {
            if (isFirstLine) {
                isFirstLine = false;
                continue;
            }
            
            // Ignorer les lignes vides
            if (line.trim().isEmpty()) {
                continue;
            }
            
            String[] parts = line.split(",");
            if (parts.length >= 6) {
                try {
                    String timestamp = parts[0].trim();
                    double open = Double.parseDouble(parts[1].trim().replace(",", "."));
                    double high = Double.parseDouble(parts[2].trim().replace(",", "."));
                    double low = Double.parseDouble(parts[3].trim().replace(",", "."));
                    double close = Double.parseDouble(parts[4].trim().replace(",", "."));
                    double volume = Double.parseDouble(parts[5].trim());
                    candles.add(new Candle(timestamp, open, high, low, close, volume));
                } catch (NumberFormatException e) {
                    // Ignorer les lignes mal formatées
                    System.err.println("⚠️ Ligne ignorée (format invalide): " + line);
                }
            }
        }
        br.close();
        return candles;
    }
}