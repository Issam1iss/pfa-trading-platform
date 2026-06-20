package ma.pfa.pfa_backend.service;

import ma.pfa.pfa_backend.engine.Candle;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MarketDataService {

    // API ExchangeRate-API (gratuite, sans clé, fiable)
    private static final String EXCHANGE_RATE_API = "https://api.exchangerate-api.com/v4/latest";
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public MarketDataService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Récupère le taux de change actuel
     */
    public Double getCurrentRate(String base, String target) {
        try {
            String url = String.format("%s/%s", EXCHANGE_RATE_API, base);
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            return root.get("rates").get(target).asDouble();
        } catch (Exception e) {
            System.err.println("❌ Erreur taux actuel: " + e.getMessage());
            return 1.16; // Valeur par défaut (EUR/USD ≈ 1.16)
        }
    }

    /**
     * Récupère les données historiques (simulation réaliste basée sur le taux actuel)
     */
    public List<Candle> getHistoricalData(String base, String target, String startDate, String endDate) {
        List<Candle> candles = new ArrayList<>();
        
        try {
            LocalDate start = LocalDate.parse(startDate);
            LocalDate end = LocalDate.parse(endDate);
            
            // Récupérer le taux actuel comme référence
            double currentRate = getCurrentRate(base, target);
            
            // Calculer le nombre de jours
            long totalDays = java.time.temporal.ChronoUnit.DAYS.between(start, end);
            if (totalDays <= 0) {
                totalDays = 252; // Environ 1 an de trading
            }
            
            // Prix de départ (simulé rétroactivement à partir du taux actuel)
            double startPrice = currentRate;
            
            // Simuler une tendance aléatoire mais réaliste
            double trend = (Math.random() - 0.5) * 0.15; // -7.5% à +7.5%
            
            System.out.println("📊 Génération de " + totalDays + " bougies pour " + base + "/" + target);
            System.out.println("   Taux actuel: " + currentRate);
            System.out.println("   Tendance: " + String.format("%.2f%%", trend * 100));
            
            for (long i = 0; i <= totalDays; i++) {
                LocalDate date = start.plusDays(i);
                
                // Éviter les weekends (optionnel)
                if (date.getDayOfWeek().getValue() > 5) {
                    continue;
                }
                
                // Variation quotidienne avec volatilité réaliste
                double volatility = 0.005 + Math.random() * 0.01; // 0.5% à 1.5%
                double change = (Math.random() - 0.5) * volatility;
                
                // Appliquer la tendance progressive
                double progress = (double) i / totalDays;
                double trendEffect = trend * progress;
                double totalChange = change + trendEffect / totalDays;
                
                // Calculer les prix
                double close = startPrice * (1 + totalChange);
                double open = close * (1 + (Math.random() - 0.5) * 0.003);
                double high = Math.max(open, close) * (1 + Math.random() * 0.002);
                double low = Math.min(open, close) * (1 - Math.random() * 0.002);
                double volume = 1000000 + Math.random() * 5000000;
                
                candles.add(new Candle(
                    date.toString(),
                    Math.round(open * 100000.0) / 100000.0,
                    Math.round(high * 100000.0) / 100000.0,
                    Math.round(low * 100000.0) / 100000.0,
                    Math.round(close * 100000.0) / 100000.0,
                    Math.round(volume)
                ));
            }
            
            System.out.println("✅ " + candles.size() + " bougies générées");
            return candles;
            
        } catch (Exception e) {
            System.err.println("❌ Erreur génération données: " + e.getMessage());
            e.printStackTrace();
            return generateFallbackData(base, target, startDate, endDate);
        }
    }

    /**
     * Données de secours en cas d'erreur
     */
    private List<Candle> generateFallbackData(String base, String target, String startDate, String endDate) {
        List<Candle> candles = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        
        double price = 1.10;
        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            if (date.getDayOfWeek().getValue() > 5) continue;
            
            price *= (1 + (Math.random() - 0.5) * 0.01);
            candles.add(new Candle(
                date.toString(),
                price * 0.998, price * 1.002, price * 0.997, price,
                1000000 + Math.random() * 5000000
            ));
        }
        return candles;
    }

    /**
     * Vérifie si l'API est disponible
     */
    public boolean isApiAvailable() {
        try {
            String url = String.format("%s/EUR", EXCHANGE_RATE_API);
            restTemplate.getForObject(url, String.class);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Récupère la liste des devises disponibles
     */
    public Set<String> getAvailableCurrencies() {
        try {
            String url = String.format("%s/EUR", EXCHANGE_RATE_API);
            String response = restTemplate.getForObject(url, String.class);
            JsonNode root = objectMapper.readTree(response);
            JsonNode rates = root.get("rates");
            
            Set<String> currencies = new TreeSet<>();
            rates.fieldNames().forEachRemaining(currencies::add);
            return currencies;
        } catch (Exception e) {
            return Set.of("EUR", "USD", "GBP", "JPY", "CHF", "CAD", "AUD", "NZD");
        }
    }
}