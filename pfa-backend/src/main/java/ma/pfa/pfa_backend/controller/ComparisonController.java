package ma.pfa.pfa_backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import ma.pfa.pfa_backend.repository.RunRepository;
import java.sql.SQLException;
import java.util.*;

@RestController
@RequestMapping("/api/comparison")
public class ComparisonController {
    
    @Autowired
    private RunRepository runRepository;
    
    @GetMapping("/runs")
    public ResponseEntity<List<Map<String, Object>>> getAllRuns() {
        try {
            return ResponseEntity.ok(runRepository.getAllRuns());
        } catch (SQLException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @PostMapping("/compare")
    public ResponseEntity<Map<String, Object>> compareRuns(@RequestBody List<Integer> runIds) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Comparaison à implémenter");
        response.put("runIds", runIds);
        return ResponseEntity.ok(response);
    }
}