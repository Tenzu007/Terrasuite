package com.terrasuite.scheduler.services;
import com.terrasuite.scheduler.models.BookingRequest;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
public class GreedyScheduler {
    public List<BookingRequest> getOptimalSchedule(List<BookingRequest> requests) {
        if (requests == null || requests.isEmpty()) return new ArrayList<>();
        List<BookingRequest> sortedRequests = requests.stream()
                .sorted(Comparator.comparing(BookingRequest::getCheckOut))
                .collect(Collectors.toList());
        List<BookingRequest> schedule = new ArrayList<>();
        BookingRequest lastAdded = null;
        for (BookingRequest request : sortedRequests) {
            if (lastAdded == null || !isOverlapping(lastAdded, request)) {
                schedule.add(request);
                lastAdded = request;
            }
        }
        return schedule;
    }
    private boolean isOverlapping(BookingRequest b1, BookingRequest b2) {
        return b2.getCheckIn().isBefore(b1.getCheckOut());
    }
}
