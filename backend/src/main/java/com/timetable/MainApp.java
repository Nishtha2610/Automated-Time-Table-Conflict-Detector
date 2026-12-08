package com.timetable;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import com.timetable.dao.*;
import com.timetable.model.*;
import com.timetable.service.detector.ConflictDetector;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalTime;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/**
 * Standalone Embedded Server for 1-Click Execution in VS Code.
 * Exposes RESTful API endpoints for the React Frontend on port 8080.
 */
public class MainApp {
    private static final int PORT = 8080;
    private static final Gson gson = new GsonBuilder().setPrettyPrinting().create();
    private static final ConflictDetector detector = new ConflictDetector();

    private static final TeacherDAO teacherDAO = new TeacherDAO();
    private static final ClassroomDAO classroomDAO = new ClassroomDAO();
    private static final CourseDAO courseDAO = new CourseDAO();
    private static final SectionDAO sectionDAO = new SectionDAO();
    private static final ScheduleDAO scheduleDAO = new ScheduleDAO();
    private static final FacultyLeaveDAO facultyLeaveDAO = new FacultyLeaveDAO();
    private static final UserWorkspaceDAO userWorkspaceDAO = new UserWorkspaceDAO();
    private static final SecureRandom secureRandom = new SecureRandom();
    private static final String OTP_SECRET = "sms-timetable-otp-hmac-secret-2026";

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // Register API endpoints
        server.createContext("/api/teachers", new TeachersHandler());
        server.createContext("/api/classrooms", new ClassroomsHandler());
        server.createContext("/api/courses", new CoursesHandler());
        server.createContext("/api/sections", new SectionsHandler());
        server.createContext("/api/schedules", new SchedulesHandler());
        server.createContext("/api/leaves", new LeavesHandler());
        server.createContext("/api/auth/send-otp", new SendOtpHandler());
        server.createContext("/api/auth/verify-otp", new VerifyOtpHandler());
        server.createContext("/api/sync", new SyncHandler());
        server.createContext("/api/validate", new ValidateHandler());
        server.createContext("/api/audit", new AuditHandler());

        server.setExecutor(null); // default executor
        System.out.println("==============================================================");
        System.out.println("  Automated Timetable Conflict Detector — Backend Service");
        System.out.println("  Running on: http://localhost:" + PORT);
        System.out.println("  Connected to MySQL via JDBC & Interval Conflict Engine Ready");
        System.out.println("==============================================================");
        server.start();
    }

    private static void enableCors(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    private static void sendJsonResponse(HttpExchange exchange, int statusCode, Object data) throws IOException {
        enableCors(exchange);
        String json = gson.toJson(data);
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    // --- Handlers ---

    static class TeachersHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                    sendJsonResponse(exchange, 200, teacherDAO.findAll());
                } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    Teacher teacher = gson.fromJson(new InputStreamReader(exchange.getRequestBody()), Teacher.class);
                    teacherDAO.insert(teacher);
                    sendJsonResponse(exchange, 201, teacher);
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class ClassroomsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                    sendJsonResponse(exchange, 200, classroomDAO.findAll());
                } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    Classroom room = gson.fromJson(new InputStreamReader(exchange.getRequestBody()), Classroom.class);
                    classroomDAO.insert(room);
                    sendJsonResponse(exchange, 201, room);
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class CoursesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                    sendJsonResponse(exchange, 200, courseDAO.findAll());
                } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    Course course = gson.fromJson(new InputStreamReader(exchange.getRequestBody()), Course.class);
                    courseDAO.insert(course);
                    sendJsonResponse(exchange, 201, course);
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class SectionsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                    sendJsonResponse(exchange, 200, sectionDAO.findAll());
                } else if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    Section sec = gson.fromJson(new InputStreamReader(exchange.getRequestBody()), Section.class);
                    sectionDAO.insert(sec);
                    sendJsonResponse(exchange, 201, sec);
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class SchedulesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String method = exchange.getRequestMethod();
            try {
                if ("GET".equalsIgnoreCase(method)) {
                    List<ScheduleEntry> entries = scheduleDAO.findAll();
                    sendJsonResponse(exchange, 200, entries);
                } else if ("POST".equalsIgnoreCase(method)) {
                    // Read JSON payload
                    String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                    JsonObject obj = JsonParser.parseString(body).getAsJsonObject();

                    int teacherId = obj.get("teacherId").getAsInt();
                    int classroomId = obj.get("classroomId").getAsInt();
                    int courseId = obj.get("courseId").getAsInt();
                    int sectionId = obj.get("sectionId").getAsInt();
                    String day = obj.get("dayOfWeek").getAsString();
                    LocalTime start = LocalTime.parse(obj.get("startTime").getAsString());
                    LocalTime end = LocalTime.parse(obj.get("endTime").getAsString());

                    Teacher teacher = teacherDAO.findById(teacherId).orElseThrow();
                    Classroom classroom = classroomDAO.findById(classroomId).orElseThrow();
                    Course course = courseDAO.findById(courseId).orElseThrow();
                    Section section = sectionDAO.findById(sectionId).orElseThrow();

                    ScheduleEntry candidate = new ScheduleEntry(
                            0, teacher, classroom, course, section,
                            new TimeSlot(day, start, end), "Fall 2026"
                    );

                    // Run Interval Conflict Detection Engine before committing!
                    List<ScheduleEntry> existing = scheduleDAO.findAll();
                    List<ConflictViolation> conflicts = detector.detectConflicts(candidate, existing);

                    if (!conflicts.isEmpty()) {
                        sendJsonResponse(exchange, 409, Map.of(
                                "status", "CONFLICT",
                                "conflicts", conflicts
                        ));
                        return;
                    }

                    boolean inserted = scheduleDAO.insert(candidate);
                    if (inserted) {
                        sendJsonResponse(exchange, 201, Map.of("status", "SUCCESS", "entry", candidate));
                    } else {
                        sendJsonResponse(exchange, 500, Map.of("error", "Database insert failed"));
                    }
                } else if ("DELETE".equalsIgnoreCase(method)) {
                    String query = exchange.getRequestURI().getQuery();
                    if (query != null && query.contains("id=")) {
                        int id = Integer.parseInt(query.split("id=")[1].split("&")[0]);
                        scheduleDAO.delete(id);
                        sendJsonResponse(exchange, 200, Map.of("deleted", id));
                    } else {
                        sendJsonResponse(exchange, 400, Map.of("error", "Missing id parameter"));
                    }
                }
            } catch (Exception e) {
                e.printStackTrace();
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class ValidateHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                JsonObject obj = JsonParser.parseString(body).getAsJsonObject();

                int teacherId = obj.get("teacherId").getAsInt();
                int classroomId = obj.get("classroomId").getAsInt();
                int courseId = obj.get("courseId").getAsInt();
                int sectionId = obj.get("sectionId").getAsInt();
                String day = obj.get("dayOfWeek").getAsString();
                LocalTime start = LocalTime.parse(obj.get("startTime").getAsString());
                LocalTime end = LocalTime.parse(obj.get("endTime").getAsString());

                Teacher teacher = teacherDAO.findById(teacherId).orElse(null);
                Classroom classroom = classroomDAO.findById(classroomId).orElse(null);
                Course course = courseDAO.findById(courseId).orElse(null);
                Section section = sectionDAO.findById(sectionId).orElse(null);

                ScheduleEntry candidate = new ScheduleEntry(0, teacher, classroom, course, section, new TimeSlot(day, start, end), "Fall 2026");
                List<ScheduleEntry> existing = scheduleDAO.findAll();
                List<ConflictViolation> conflicts = detector.detectConflicts(candidate, existing);

                sendJsonResponse(exchange, 200, Map.of(
                        "hasConflict", !conflicts.isEmpty(),
                        "conflictCount", conflicts.size(),
                        "violations", conflicts
                ));
            } catch (Exception e) {
                sendJsonResponse(exchange, 400, Map.of("error", e.getMessage()));
            }
        }
    }

    static class AuditHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            try {
                List<ScheduleEntry> all = scheduleDAO.findAll();
                List<ConflictViolation> violations = detector.auditEntireTimetable(all);
                sendJsonResponse(exchange, 200, Map.of(
                        "totalSchedules", all.size(),
                        "totalConflicts", violations.size(),
                        "auditResults", violations
                ));
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    static class LeavesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String method = exchange.getRequestMethod();
            try {
                if ("GET".equalsIgnoreCase(method)) {
                    sendJsonResponse(exchange, 200, facultyLeaveDAO.findAll());
                } else if ("POST".equalsIgnoreCase(method)) {
                    FacultyLeave leave = gson.fromJson(new InputStreamReader(exchange.getRequestBody(), StandardCharsets.UTF_8), FacultyLeave.class);
                    facultyLeaveDAO.insert(leave);
                    sendJsonResponse(exchange, 201, leave);
                } else if ("DELETE".equalsIgnoreCase(method)) {
                    String query = exchange.getRequestURI().getQuery();
                    if (query != null && query.contains("id=")) {
                        int id = Integer.parseInt(query.split("id=")[1].split("&")[0]);
                        facultyLeaveDAO.delete(id);
                        sendJsonResponse(exchange, 200, Map.of("deleted", id));
                    } else {
                        sendJsonResponse(exchange, 400, Map.of("error", "Missing id parameter"));
                    }
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("error", e.getMessage()));
            }
        }
    }

    private static String signOtp(String email, String code, long expiresAt) throws Exception {
        String payload = email.toLowerCase() + "|" + code + "|" + expiresAt;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(OTP_SECRET.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder(hash.length * 2);
        for (byte b : hash) {
            hex.append(String.format("%02x", b));
        }
        return hex.toString();
    }

    static class SendOtpHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, Map.of("ok", false, "error", "Method not allowed"));
                return;
            }
            try {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                JsonObject obj = JsonParser.parseString(body).getAsJsonObject();
                String name = obj.has("name") ? obj.get("name").getAsString().trim() : "";
                String email = obj.has("email") ? obj.get("email").getAsString().trim().toLowerCase() : "";

                if (name.isEmpty()) {
                    sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Please enter your full name."));
                    return;
                }
                if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
                    sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Please enter a valid email address."));
                    return;
                }

                String code = String.valueOf(1000 + secureRandom.nextInt(9000));
                long expiresAt = System.currentTimeMillis() + (10 * 60 * 1000L);
                String token = signOtp(email, code, expiresAt);

                Map<String, Object> resp = new LinkedHashMap<>();
                resp.put("ok", true);
                resp.put("token", token);
                resp.put("expiresAt", expiresAt);
                resp.put("mail_sent", false);
                resp.put("demo_code", code);
                sendJsonResponse(exchange, 200, resp);
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("ok", false, "error", e.getMessage()));
            }
        }
    }

    static class VerifyOtpHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, Map.of("ok", false, "error", "Method not allowed"));
                return;
            }
            try {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                JsonObject obj = JsonParser.parseString(body).getAsJsonObject();
                String email = obj.has("email") ? obj.get("email").getAsString().trim().toLowerCase() : "";
                String code = obj.has("code") ? obj.get("code").getAsString().trim() : "";
                String token = obj.has("token") ? obj.get("token").getAsString().trim() : "";
                long expiresAt = obj.has("expiresAt") ? obj.get("expiresAt").getAsLong() : 0L;

                if (!code.matches("^\\d{4}$")) {
                    sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Please enter the 4-digit code."));
                    return;
                }
                if (expiresAt <= 0 || System.currentTimeMillis() > expiresAt) {
                    sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Code expired. Please request a new 4-digit code."));
                    return;
                }

                String expected = signOtp(email, code, expiresAt);
                boolean valid = MessageDigest.isEqual(
                        token.getBytes(StandardCharsets.UTF_8),
                        expected.getBytes(StandardCharsets.UTF_8)
                );

                if (!valid) {
                    sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Invalid 4-digit code. Please check and try again."));
                    return;
                }

                sendJsonResponse(exchange, 200, Map.of("ok", true, "verified", true));
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("ok", false, "error", e.getMessage()));
            }
        }
    }

    static class SyncHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            enableCors(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String method = exchange.getRequestMethod();
            try {
                if ("GET".equalsIgnoreCase(method)) {
                    String query = exchange.getRequestURI().getRawQuery();
                    String email = "";
                    if (query != null && query.contains("email=")) {
                        email = URLDecoder.decode(query.split("email=")[1].split("&")[0], StandardCharsets.UTF_8).trim().toLowerCase();
                    }
                    if (email.isEmpty()) {
                        sendJsonResponse(exchange, 400, Map.of("ok", false, "error", "Missing email parameter"));
                        return;
                    }
                    Optional<String> data = userWorkspaceDAO.findByEmail(email);
                    if (data.isPresent()) {
                        JsonObject workspaceObj = JsonParser.parseString(data.get()).getAsJsonObject();
                        sendJsonResponse(exchange, 200, Map.of("ok", true, "found", true, "workspace", workspaceObj));
                    } else {
                        sendJsonResponse(exchange, 200, Map.of("ok", true, "found", false));
                    }
                } else if ("POST".equalsIgnoreCase(method)) {
                    String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                    JsonObject obj = JsonParser.parseString(body).getAsJsonObject();
                    String email = obj.get("email").getAsString().trim().toLowerCase();
                    String name = obj.has("name") ? obj.get("name").getAsString().trim() : email;
                    String workspaceJson = gson.toJson(obj.get("workspace"));
                    userWorkspaceDAO.upsert(email, name, workspaceJson);
                    sendJsonResponse(exchange, 200, Map.of("ok", true, "synced", true));
                }
            } catch (Exception e) {
                sendJsonResponse(exchange, 500, Map.of("ok", false, "error", e.getMessage()));
            }
        }
    }
}
