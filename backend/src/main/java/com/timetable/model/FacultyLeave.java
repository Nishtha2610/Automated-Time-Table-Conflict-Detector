package com.timetable.model;

/**
 * Represents a faculty leave application with an optional substitute instructor.
 * Extends BaseEntity to inherit id and createdAt metadata.
 */
public class FacultyLeave extends BaseEntity {
    private int teacherId;
    private String teacherName;
    private Integer substituteTeacherId;
    private String substituteTeacherName;
    private String startDate;
    private String endDate;
    private String reason;
    private String status;

    public FacultyLeave() {
        super();
        this.status = "APPROVED";
    }

    public FacultyLeave(int id, int teacherId, String teacherName, Integer substituteTeacherId,
                        String substituteTeacherName, String startDate, String endDate,
                        String reason, String status) {
        super(id);
        this.teacherId = teacherId;
        this.teacherName = teacherName;
        this.substituteTeacherId = substituteTeacherId;
        this.substituteTeacherName = substituteTeacherName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.reason = reason;
        this.status = status != null ? status : "APPROVED";
    }

    public int getTeacherId() { return teacherId; }
    public void setTeacherId(int teacherId) { this.teacherId = teacherId; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public Integer getSubstituteTeacherId() { return substituteTeacherId; }
    public void setSubstituteTeacherId(Integer substituteTeacherId) { this.substituteTeacherId = substituteTeacherId; }

    public String getSubstituteTeacherName() { return substituteTeacherName; }
    public void setSubstituteTeacherName(String substituteTeacherName) { this.substituteTeacherName = substituteTeacherName; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
