package com.terrasuite.scheduler;
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;
import com.terrasuite.scheduler.models.BookingRequest;
import com.terrasuite.scheduler.services.GreedyScheduler;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
public class SchedulerServer {
    private static final GreedyScheduler scheduler = new GreedyScheduler();
    public static void main(String[] args) throws IOException {
        int port = 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/v1/scheduler/health", exchange -> {
            String response = "{\"status\": \"UP\", \"service\": \"TerraSuite Scheduler Engine\"}";
            sendResponse(exchange, response, 200);
        });
        server.createContext("/api/v1/scheduler/optimize", exchange -> {
            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                try {
                    String body = new String(exchange.getRequestBody().readAllBytes());
                    List<BookingRequest> requests = parseJson(body);
                    var roomGroups = requests.stream()
                            .collect(Collectors.groupingBy(BookingRequest::getRoomId));
                    var optimalSchedules = roomGroups.entrySet().stream()
                            .collect(Collectors.toMap(e -> e.getKey().toString(), e -> scheduler.getOptimalSchedule(e.getValue())));
                    String response = formatJsonResponse(requests.size(), optimalSchedules);
                    sendResponse(exchange, response, 200);
                } catch (Exception e) {
                    sendResponse(exchange, "{\"error\": \"" + e.getMessage() + "\"}", 400);
                }
            } else {
                sendResponse(exchange, "Method Not Allowed", 405);
            }
        });
        System.out.println("🚀 TerraSuite Scheduler Engine started on port " + port);
        server.start();
    }
    private static void sendResponse(HttpExchange exchange, String response, int statusCode) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.sendResponseHeaders(statusCode, response.length());
        OutputStream os = exchange.getResponseBody();
        os.write(response.getBytes());
        os.close();
    }
    private static List<BookingRequest> parseJson(String json) {
        List<BookingRequest> requests = new ArrayList<>();
        Pattern pattern = Pattern.compile("\\{[^\\}]+\\}");
        Matcher matcher = pattern.matcher(json);
        while (matcher.find()) {
            String obj = matcher.group();
            String name = extractValue(obj, "guestName");
            int roomId = Integer.parseInt(extractValue(obj, "roomId"));
            LocalDate checkIn = LocalDate.parse(extractValue(obj, "checkIn"));
            LocalDate checkOut = LocalDate.parse(extractValue(obj, "checkOut"));
            requests.add(new BookingRequest(name, roomId, checkIn, checkOut));
        }
        return requests;
    }
    private static String extractValue(String json, String key) {
        Pattern pattern = Pattern.compile("\"" + key + "\":\\s*\"?([^\",\\}]+)\"?");
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) return matcher.group(1).trim().replace("\"", "");
        return "";
    }
    private static String formatJsonResponse(int total, java.util.Map<String, List<BookingRequest>> schedules) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"totalRequests\": ").append(total).append(", \"algorithm\": \"Greedy Interval Scheduling\", \"optimizedSchedule\": {");
        int i = 0;
        for (var entry : schedules.entrySet()) {
            if (i > 0) sb.append(",");
            sb.append("\"").append(entry.getKey()).append("\": [");
            for (int j = 0; j < entry.getValue().size(); j++) {
                if (j > 0) sb.append(",");
                BookingRequest b = entry.getValue().get(j);
                sb.append(String.format("{\"guestName\": \"%s\", \"checkIn\": \"%s\", \"checkOut\": \"%s\"}", b.getGuestName(), b.getCheckIn(), b.getCheckOut()));
            }
            sb.append("]");
            i++;
        }
        sb.append("}}");
        return sb.toString();
    }
}
