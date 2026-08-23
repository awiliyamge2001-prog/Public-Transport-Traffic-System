package com.transport.ticketing.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Document(collection = "tickets")
public class Ticket {
    @Id
    private String id;
    private String userId;
    private String routeId;
    private String transportType; // BUS, TRAIN
    private String origin;
    private String destination;
    private double distanceKm;
    private double fareAmount;
    private String status; // VALID, USED, CANCELLED, EXPIRED
    private String qrCode;
    private Date bookingDate;
    private Date validUntil;

    public Ticket() {
        this.bookingDate = new Date();
    }

    public Ticket(String id, String userId, String routeId, String transportType, String origin, String destination, double distanceKm, double fareAmount, String status, String qrCode, Date validUntil) {
        this.id = id;
        this.userId = userId;
        this.routeId = routeId;
        this.transportType = transportType;
        this.origin = origin;
        this.destination = destination;
        this.distanceKm = distanceKm;
        this.fareAmount = fareAmount;
        this.status = status;
        this.qrCode = qrCode;
        this.bookingDate = new Date();
        this.validUntil = validUntil;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getRouteId() { return routeId; }
    public void setRouteId(String routeId) { this.routeId = routeId; }

    public String getTransportType() { return transportType; }
    public void setTransportType(String transportType) { this.transportType = transportType; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

    public double getFareAmount() { return fareAmount; }
    public void setFareAmount(double fareAmount) { this.fareAmount = fareAmount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getQrCode() { return qrCode; }
    public void setQrCode(String qrCode) { this.qrCode = qrCode; }

    public Date getBookingDate() { return bookingDate; }
    public void setBookingDate(Date bookingDate) { this.bookingDate = bookingDate; }

    public Date getValidUntil() { return validUntil; }
    public void setValidUntil(Date validUntil) { this.validUntil = validUntil; }
}
