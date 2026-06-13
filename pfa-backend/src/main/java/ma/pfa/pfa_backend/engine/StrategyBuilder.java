package ma.pfa.pfa_backend.engine;

import org.springframework.stereotype.Component;
import java.util.*;

@Component
public class StrategyBuilder {
    
    public DynamicStrategy buildFromNodes(List<Map<String, Object>> nodes, List<Map<String, Object>> edges) {
        // Créer une map des nœuds par ID
        Map<String, Map<String, Object>> nodeMap = new HashMap<>();
        
        for (Map<String, Object> node : nodes) {
            String id = (String) node.get("id");
            nodeMap.put(id, node);
        }
        
        // Déterminer l'ordre d'exécution
        List<String> executionOrder = new ArrayList<>();
        
        // 1. D'abord les indicateurs
        for (Map<String, Object> node : nodes) {
            if ("indicator".equals(node.get("type"))) {
                executionOrder.add((String) node.get("id"));
            }
        }
        // 2. Ensuite les conditions
        for (Map<String, Object> node : nodes) {
            if ("condition".equals(node.get("type"))) {
                executionOrder.add((String) node.get("id"));
            }
        }
        // 3. Enfin les actions
        for (Map<String, Object> node : nodes) {
            if ("action".equals(node.get("type"))) {
                executionOrder.add((String) node.get("id"));
            }
        }
        
        System.out.println("=== STRATÉGIE DYNAMIQUE CRÉÉE ===");
        System.out.println("Nœuds: " + nodeMap.keySet());
        System.out.println("Ordre: " + executionOrder);
        
        return new DynamicStrategy(executionOrder, nodeMap);
    }
}