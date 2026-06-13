package ma.pfa.pfa_backend.repository;

import org.springframework.stereotype.Repository;
import java.sql.*;
import java.util.*;

@Repository
public class RunRepository {
    private Connection connection;
    
    public RunRepository() throws SQLException {
        connection = DriverManager.getConnection("jdbc:sqlite:backtest_runs.db");
        createTables();
    }
    
    private void createTables() throws SQLException {
        String sql = """
            CREATE TABLE IF NOT EXISTS backtest_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                strategy_json TEXT,
                total_return REAL,
                max_drawdown REAL,
                win_rate REAL,
                profit_factor REAL,
                final_capital REAL,
                total_trades INTEGER
            )
        """;
        try (Statement stmt = connection.createStatement()) {
            stmt.execute(sql);
        }
    }
    
    public void saveRun(Map<String, Object> runData, String strategyJson) throws SQLException {
        String sql = """
            INSERT INTO backtest_runs 
            (strategy_json, total_return, max_drawdown, win_rate, profit_factor, final_capital, total_trades)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """;
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, strategyJson);
            pstmt.setDouble(2, (double) runData.get("totalReturn"));
            pstmt.setDouble(3, (double) runData.get("maxDrawdown"));
            pstmt.setDouble(4, (double) runData.get("winRate"));
            pstmt.setDouble(5, (double) runData.get("profitFactor"));
            pstmt.setDouble(6, (double) runData.get("finalCapital"));
            pstmt.setInt(7, (int) runData.get("totalTrades"));
            pstmt.executeUpdate();
        }
    }
    
    public List<Map<String, Object>> getAllRuns() throws SQLException {
        List<Map<String, Object>> runs = new ArrayList<>();
        String sql = "SELECT * FROM backtest_runs ORDER BY timestamp DESC";
        
        try (Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                Map<String, Object> run = new HashMap<>();
                run.put("id", rs.getInt("id"));
                run.put("timestamp", rs.getString("timestamp"));
                run.put("total_return", rs.getDouble("total_return"));
                run.put("max_drawdown", rs.getDouble("max_drawdown"));
                run.put("win_rate", rs.getDouble("win_rate"));
                run.put("profit_factor", rs.getDouble("profit_factor"));
                run.put("final_capital", rs.getDouble("final_capital"));
                run.put("total_trades", rs.getInt("total_trades"));
                runs.add(run);
            }
        }
        return runs;
    }
}