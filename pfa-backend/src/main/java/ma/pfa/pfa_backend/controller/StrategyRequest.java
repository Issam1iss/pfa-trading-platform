package ma.pfa.pfa_backend.controller;

import java.util.List;
import java.util.Map;

public class StrategyRequest {

    private List<Node> nodes;

    // Getter et Setter principal

    public List<Node> getNodes() {
        return nodes;
    }

    public void setNodes(List<Node> nodes) {
        this.nodes = nodes;
    }

    // --- Classes internes pour représenter les blocs React Flow ---

    public static class Node {

        private String id;
        private String type;

        // Contient "period", "type", "operator", etc.
        private Map<String, Object> data;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public Map<String, Object> getData() {
            return data;
        }

        public void setData(Map<String, Object> data) {
            this.data = data;
        }
    }
}