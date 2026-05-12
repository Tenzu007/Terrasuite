package com.terrasuite.scheduler.models;
import java.time.LocalDate;
public class BookingRequest {
    private String guestName;
    private int roomId;
    private LocalDate checkIn;
    private LocalDate checkOut;
    public BookingRequest() {}
    public BookingRequest(String guestName, int roomId, LocalDate checkIn, LocalDate checkOut) {
        this.guestName = guestName;
        this.roomId = roomId;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
    }
    public String getGuestName() { return guestName; }
    public void setGuestName(String guestName) { this.guestName = guestName; }
    public int getRoomId() { return roomId; }
    public void setRoomId(int roomId) { this.roomId = roomId; }
    public LocalDate getCheckIn() { return checkIn; }
    public void setCheckIn(LocalDate checkIn) { this.checkIn = checkIn; }
    public LocalDate getCheckOut() { return checkOut; }
    public void setCheckOut(LocalDate checkOut) { this.checkOut = checkOut; }
}
