package com.sita.sql;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/sql")
public class SqlController {

    private final SqlService sqlService;

    public SqlController(SqlService sqlService) {
        this.sqlService = sqlService;
    }

    @PostMapping("/execute")
    public ResponseEntity<Map<String, String>> executeSql(@RequestBody Map<String, String> payload, Principal principal) {
        String sql = payload.get("sql");
        String tableName = payload.get("tableName");
        String actionType = payload.get("actionType");
        
        if (sql == null || sql.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "SQL cannot be empty"));
        }
        try {
            sqlService.executeSql(sql, tableName, actionType, principal.getName());
            return ResponseEntity.ok(Map.of("message", "SQL executed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @org.springframework.web.bind.annotation.GetMapping("/tables")
    public ResponseEntity<java.util.List<String>> getTables(Principal principal) {
        return ResponseEntity.ok(sqlService.getCreatedTables(principal.getName()));
    }
}
