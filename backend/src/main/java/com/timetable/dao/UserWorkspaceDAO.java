package com.timetable.dao;

import com.timetable.config.DBConnection;

import java.sql.*;
import java.util.Optional;

/**
 * JDBC Data Access Object for Cross-Device User Workspace Synchronization.
 */
public class UserWorkspaceDAO {

    public Optional<String> findByEmail(String email) throws SQLException {
        String sql = "SELECT workspace_json FROM user_workspaces WHERE email = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.toLowerCase());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.ofNullable(rs.getString("workspace_json"));
                }
            }
        }
        return Optional.empty();
    }

    public boolean upsert(String email, String fullName, String workspaceJson) throws SQLException {
        String sql = "INSERT INTO user_workspaces (email, full_name, workspace_json) VALUES (?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), workspace_json = VALUES(workspace_json)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.toLowerCase());
            ps.setString(2, fullName);
            ps.setString(3, workspaceJson);
            return ps.executeUpdate() > 0;
        }
    }
}
