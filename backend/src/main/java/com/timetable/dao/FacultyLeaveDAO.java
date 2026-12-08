package com.timetable.dao;

import com.timetable.config.DBConnection;
import com.timetable.model.FacultyLeave;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * JDBC Data Access Object for managing Faculty Leave & Substitute records.
 */
public class FacultyLeaveDAO {

    public List<FacultyLeave> findAll() throws SQLException {
        List<FacultyLeave> list = new ArrayList<>();
        String sql = "SELECT fl.id, fl.teacher_id, t.full_name AS teacher_name, " +
                     "fl.substitute_teacher_id, st.full_name AS substitute_name, " +
                     "fl.start_date, fl.end_date, fl.reason, fl.status " +
                     "FROM faculty_leaves fl " +
                     "JOIN teachers t ON fl.teacher_id = t.id " +
                     "LEFT JOIN teachers st ON fl.substitute_teacher_id = st.id " +
                     "ORDER BY fl.start_date DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                int subIdRaw = rs.getInt("substitute_teacher_id");
                Integer subId = rs.wasNull() ? null : subIdRaw;
                list.add(new FacultyLeave(
                        rs.getInt("id"),
                        rs.getInt("teacher_id"),
                        rs.getString("teacher_name"),
                        subId,
                        rs.getString("substitute_name"),
                        rs.getDate("start_date").toString(),
                        rs.getDate("end_date").toString(),
                        rs.getString("reason"),
                        rs.getString("status")
                ));
            }
        }
        return list;
    }

    public boolean insert(FacultyLeave leave) throws SQLException {
        String sql = "INSERT INTO faculty_leaves (teacher_id, substitute_teacher_id, start_date, end_date, reason, status) " +
                     "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, leave.getTeacherId());
            if (leave.getSubstituteTeacherId() != null && leave.getSubstituteTeacherId() > 0) {
                ps.setInt(2, leave.getSubstituteTeacherId());
            } else {
                ps.setNull(2, Types.INTEGER);
            }
            ps.setDate(3, Date.valueOf(leave.getStartDate()));
            ps.setDate(4, Date.valueOf(leave.getEndDate()));
            ps.setString(5, leave.getReason());
            ps.setString(6, leave.getStatus() != null ? leave.getStatus() : "APPROVED");

            int affected = ps.executeUpdate();
            if (affected > 0) {
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        leave.setId(keys.getInt(1));
                    }
                }
                return true;
            }
        }
        return false;
    }

    public boolean delete(int id) throws SQLException {
        String sql = "DELETE FROM faculty_leaves WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }
}
