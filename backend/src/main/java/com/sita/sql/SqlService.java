package com.sita.sql;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class SqlService {

    private final JdbcTemplate jdbcTemplate;

    public SqlService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void executeSql(String sql, String tableName, String actionType, String username) {
        // Very basic validation - in production, this needs robust parsing to prevent SQL injection!
        String lowerSql = sql.toLowerCase().trim();
        if (lowerSql.startsWith("create ") || lowerSql.startsWith("update ") || 
            lowerSql.startsWith("delete ") || lowerSql.startsWith("drop ") || 
            lowerSql.startsWith("alter ") || lowerSql.startsWith("insert ")) {
             
             jdbcTemplate.execute(sql);
             
             // If it was a CREATE statement, record ownership
             if ("Create Table".equalsIgnoreCase(actionType) && tableName != null && !tableName.trim().isEmpty()) {
                 // Check if mapping already exists to avoid duplicates
                 Integer count = jdbcTemplate.queryForObject(
                     "SELECT count(*) FROM user_tables WHERE username = ? AND table_name = ?", 
                     Integer.class, username, tableName.toUpperCase());
                 if (count == null || count == 0) {
                     jdbcTemplate.update("INSERT INTO user_tables (username, table_name) VALUES (?, ?)", 
                         username, tableName.toUpperCase());
                 }
             }
             
             // If it was a DROP statement, we might want to remove ownership (optional for this demo)
        } else {
             throw new IllegalArgumentException("Only DDL and DML statements are allowed for this endpoint.");
        }
    }

    public java.util.List<String> getCreatedTables(String username) {
        String query = "SELECT table_name FROM user_tables WHERE username = ?";
        return jdbcTemplate.queryForList(query, String.class, username);
    }
}
