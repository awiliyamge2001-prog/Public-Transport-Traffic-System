package com.transport.ticketing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public class BookingRequest {
    @NotBlank(message = "User ID is required")
    private String userId;

    private String routeId;
    private String transportType = "BUS";

    @NotBlank(message = "Origin is required")
    private String origin;

    @NotBlank(message = "Destination is required")
    private String destination;

    @Positive(message = "Distance must be greater than 0")
    private double distanceKm;

    public BookingRequest() {}

    public BookingRequest(String userId, String routeId, String transportType, String origin, String destination, double distanceKm) {
        this.userId = userId;
        this.routeId = routeId;
        this.transportType = transportType;
        this.origin = origin;
        this.destination = destination;
        this.distanceKm = distanceKm;
    }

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
}
