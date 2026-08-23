package com.transport.transit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "routes")
public class TransitRoute {
    @Id
    private String id;
    private String routeNumber;
    private String name;
    private String transportType; // BUS, TRAIN, METRO
    private String origin;
    private String destination;
    private double distanceKm;
    private int estimatedDurationMinutes;
    private List<String> stops;
    private boolean active = true;

    public TransitRoute() {}

    public TransitRoute(String id, String routeNumber, String name, String transportType, String origin, String destination, double distanceKm, int estimatedDurationMinutes, List<String> stops) {
        this.id = id;
        this.routeNumber = routeNumber;
        this.name = name;
        this.transportType = transportType;
        this.origin = origin;
        this.destination = destination;
        this.distanceKm = distanceKm;
        this.estimatedDurationMinutes = estimatedDurationMinutes;
        this.stops = stops;
        this.active = true;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRouteNumber() { return routeNumber; }
    public void setRouteNumber(String routeNumber) { this.routeNumber = routeNumber; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getTransportType() { return transportType; }
    public void setTransportType(String transportType) { this.transportType = transportType; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(double distanceKm) { this.distanceKm = distanceKm; }

    public int getEstimatedDurationMinutes() { return estimatedDurationMinutes; }
    public void setEstimatedDurationMinutes(int estimatedDurationMinutes) { this.estimatedDurationMinutes = estimatedDurationMinutes; }

    public List<String> getStops() { return stops; }
    public void setStops(List<String> stops) { this.stops = stops; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
