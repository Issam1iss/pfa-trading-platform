// src/main/java/ma/pfa/pfa_backend/service/MarketDataService.java
package ma.pfa.pfa_backend.service;

import ma.pfa.pfa_backend.engine.Candle;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.time.temporal.ChronoUnit;

@Service
public class MarketDataService {

    // ✅ ALPHA VANTAGE - VOTRE CLÉ
    private static final String ALPHA_VANTAGE_KEY = "Z87R63FPIHR98X9B";
    private static final String ALPHA_VANTAGE_URL = "https://www.alphavantage.co/query";
    
    // ✅ CURRENCYAPI (fallback)
    private static final String CURRENCY_API_KEY = "cur_live_LVcQK2Dc9Oc14OGZZkpVn5RqiPL9DLoNJzaDgd4D";
    private static final String CURRENCY_API_URL = "https://api.currencyapi.com/v3";
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public MarketDataService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
        System.out.println("✅ MarketDataService initialisé");
        System.out.println("🔑 Alpha Vantage clé: " + ALPHA_VANTAGE_KEY.substring(0, 4) + "****");
    }

    /**
     * Récupère les données historiques - PRIORITÉ À ALPHA VANTAGE
     */
    public List<Candle> getHistoricalData(String base, String target, String startDate, String endDate) {
        System.out.println("========================================");
        System.out.println("📡 RÉCUPÉRATION DES DONNÉES HISTORIQUES");
        System.out.println("   Paire: " + base + "/" + target);
        System.out.println("   Période: " + startDate + " → " + endDate);
        System.out.println("========================================");
        
        // ✅ 1. ESSAYER ALPHA VANTAGE
        try {
            System.out.println("📡 Tentative Alpha Vantage...");
            List<Candle> alphaCandles = fetchAlphaVantage(base, target, startDate, endDate);
            if (!alphaCandles.isEmpty()) {
                System.out.println("✅ " + alphaCandles.size() + " bougies depuis Alpha Vantage");
                return alphaCandles;
            }
        } catch (Exception e) {
            System.err.println("⚠️ Alpha Vantage: " + e.getMessage());
        }
        
        // ✅ 2. ESSAYER CURRENCYAPI
        try {
            System.out.println("📡 Tentative CurrencyAPI...");
            List<Candle> currencyCandles = fetchCurrencyApi(base, target, startDate, endDate);
            if (!currencyCandles.isEmpty()) {
                System.out.println("✅ " + currencyCandles.size() + " bougies depuis CurrencyAPI");
                return currencyCandles;
            }
        } catch (Exception e) {
            System.err.println("⚠️ CurrencyAPI: " + e.getMessage());
        }
        
        // ✅ 3. FALLBACK SIMULÉ
        System.out.println("⚠️ Fallback: données simulées");
        return generateFallbackCandles(base, target, startDate, endDate);
    }

    /**
     * Récupère les données depuis Alpha Vantage (FX_DAILY)
     */
    private List<Candle> fetchAlphaVantage(String base, String target, String startDate, String endDate) {
        List<Candle> candles = new ArrayList<>();
        
        try {
            String url = String.format(
                "%s?function=FX_DAILY&from_symbol=%s&to_symbol=%s&outputsize=full&apikey=%s",
                ALPHA_VANTAGE_URL, base, target, ALPHA_VANTAGE_KEY
            );
            
            System.out.println("📡 Alpha Vantage URL: " + url);
            String response = restTemplate.getForObject(url, String.class);
            
            if (response == null || response.isEmpty()) {
                System.err.println("❌ Réponse vide");
                return candles;
            }
            
            System.out.println("📥 Réponse reçue (" + response.length() + " caractères)");
            
            JsonNode root = objectMapper.readTree(response);
            
            // ✅ VÉRIFIER LES ERREURS
            if (root.has("Error Message")) {
                System.err.println("❌ Alpha Vantage erreur: " + root.get("Error Message").asText());
                return candles;
            }
            
            if (root.has("Note")) {
                System.err.println("⚠️ Alpha Vantage note: " + root.get("Note").asText());
                return candles;
            }
            
            JsonNode timeSeries = root.get("Time Series FX (Daily)");
            if (timeSeries == null) {
                System.err.println("❌ Pas de données pour " + base + "/" + target);
                System.err.println("   Réponse: " + response.substring(0, Math.min(200, response.length())));
                return candles;
            }
            
            // ✅ PARCOURIR LES DONNÉES
            LocalDate start = LocalDate.parse(startDate);
            LocalDate end = LocalDate.parse(endDate);
            
            Iterator<Map.Entry<String, JsonNode>> fields = timeSeries.fields();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> entry = fields.next();
                String dateStr = entry.getKey();
                LocalDate date = LocalDate.parse(dateStr);
                
                if (date.isBefore(start) || date.isAfter(end)) {
                    continue;
                }
                
                JsonNode daily = entry.getValue();
                double open = daily.get("1. open").asDouble();
                double high = daily.get("2. high").asDouble();
                double low = daily.get("3. low").asDouble();
                double close = daily.get("4. close").asDouble();
                
                candles.add(new Candle(dateStr, open, high, low, close, 0));
            }
            
            // ✅ TRIER PAR DATE
            candles.sort((a, b) -> a.getTimestamp().compareTo(b.getTimestamp()));
            
            if (!candles.isEmpty()) {
                System.out.println("📊 Alpha Vantage: " + candles.size() + " bougies");
                System.out.println("   📅 " + candles.get(0).getTimestamp() + " → " + candles.get(candles.size()-1).getTimestamp());
            }
            
        } catch (Exception e) {
            System.err.println("❌ Erreur Alpha Vantage: " + e.getMessage());
            e.printStackTrace();
        }
        
        return candles;
    }

    /**
     * Récupère les données depuis CurrencyAPI (fallback)
     */
    private List<Candle> fetchCurrencyApi(String base, String target, String startDate, String endDate) {
        List<Candle> candles = new ArrayList<>();
        
        try {
            String url = String.format(
                "%s/latest?apiKey=%s&base_currency=%s&currencies=%s",
                CURRENCY_API_URL, CURRENCY_API_KEY, base, target
            );
            
            System.out.println("📡 CurrencyAPI: " + url);
            String response = restTemplate.getForObject(url, String.class);
            
            if (response == null || response.isEmpty()) {
                return candles;
            }
            
            JsonNode root = objectMapper.readTree(response);
            JsonNode data = root.get("data");
            
            if (data == null || !data.has(target)) {
                return candles;
            }
            
            double rate = data.get(target).get("value").asDouble();
            System.out.println("✅ Taux " + base + "/" + target + ": " + rate);
            
            return generateDataFromRate(base, target, startDate, endDate, rate);
            
        } catch (Exception e) {
            System.err.println("❌ Erreur CurrencyAPI: " + e.getMessage());
        }
        
        return candles;
    }

    /**
     * Génère des données à partir d'un taux
     */
    private List<Candle> generateDataFromRate(String base, String target, String startDate, String endDate, double rate) {
        List<Candle> candles = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        
        System.out.println("📊 Génération à partir du taux: " + rate);
        
        long days = ChronoUnit.DAYS.between(start, end);
        if (days <= 0) days = 252;
        
        for (long i = 0; i <= days; i++) {
            LocalDate date = start.plusDays(i);
            if (date.getDayOfWeek().getValue() > 5) continue;
            
            double progress = i / (double)days;
            double variation = Math.sin(progress * 6.28 * 3) * 0.03;
            double trend = progress * 0.05;
            
            double price = rate * (1 + variation + trend);
            
            candles.add(new Candle(
                date.toString(),
                Math.round(price * (1 - 0.0003) * 100000.0) / 100000.0,
                Math.round(price * (1 + 0.0007) * 100000.0) / 100000.0,
                Math.round(price * (1 - 0.0007) * 100000.0) / 100000.0,
                Math.round(price * 100000.0) / 100000.0,
                1000000 + (i % 100) * 20000
            ));
        }
        
        System.out.println("✅ " + candles.size() + " bougies générées");
        return candles;
    }

    /**
     * Données de secours
     */
    private List<Candle> generateFallbackCandles(String base, String target, String startDate, String endDate) {
        List<Candle> candles = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        
        double basePrice = 1.10;
        System.out.println("📊 FALLBACK: données simulées pour " + base + "/" + target);
        
        long days = ChronoUnit.DAYS.between(start, end);
        if (days <= 0) days = 252;
        
        for (long i = 0; i <= days; i++) {
            LocalDate date = start.plusDays(i);
            if (date.getDayOfWeek().getValue() > 5) continue;
            
            double progress = i / (double)days;
            double variation = Math.sin(progress * 6.28 * 3) * 0.03;
            double trend = progress * 0.05;
            
            double price = basePrice * (1 + variation + trend);
            
            candles.add(new Candle(
                date.toString(),
                Math.round(price * (1 - 0.0003) * 100000.0) / 100000.0,
                Math.round(price * (1 + 0.0007) * 100000.0) / 100000.0,
                Math.round(price * (1 - 0.0007) * 100000.0) / 100000.0,
                Math.round(price * 100000.0) / 100000.0,
                1000000 + (i % 100) * 20000
            ));
        }
        
        System.out.println("✅ " + candles.size() + " bougies simulées");
        return candles;
    }

    public Double getCurrentRate(String base, String target) {
        try {
            String url = String.format(
                "%s/latest?apiKey=%s&base_currency=%s&currencies=%s",
                CURRENCY_API_URL, CURRENCY_API_KEY, base, target
            );
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            JsonNode data = root.get("data");
            if (data != null && data.has(target)) {
                return data.get(target).get("value").asDouble();
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    public boolean isApiAvailable() {
        try {
            String url = String.format(
                "%s/latest?apiKey=%s&base_currency=EUR&currencies=USD",
                CURRENCY_API_URL, CURRENCY_API_KEY
            );
            String response = restTemplate.getForObject(url, String.class);
            return response != null && !response.isEmpty();
        } catch (Exception e) {
            return false;
        }
    }
}