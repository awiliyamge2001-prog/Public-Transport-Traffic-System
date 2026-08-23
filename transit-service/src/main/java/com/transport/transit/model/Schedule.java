package com.transport.transit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "schedules")
public class Schedule {
    @Id
    private String id;
    private String routeId;
    private String departureTime;
    private String arrivalTime;
    private int frequencyMinutes;
    private List<String> operatingDays;
    private String vehicleId;

    public Schedule() {}

    public Schedule(String id, String routeId, String departureTime, String arrivalTime, int frequencyMinutes, List<String> operatingDays, String vehicleId) {
        this.id = id;
        this.routeId = routeId;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.frequencyMinutes = frequencyMinutes;
        this.operatingDays = operatingDays;
        this.vehicleId = vehicleId;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRouteId() { return routeId; }
    public void setRouteId(String routeId) { this.routeId = routeId; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

    public int getFrequencyMinutes() { return frequencyMinutes; }
    public void setFrequencyMinutes(int frequencyMinutes) { this.frequencyMinutes = frequencyMinutes; }

    public List<String> getOperatingDays() { return operatingDays; }
    public void setOperatingDays(List<String> operatingDays) { this.operatingDays = operatingDays; }

    public String getVehicleId() { return vehicleId; }
    public void setVehicleId(String vehicleId) { this.vehicleId = vehicleId; }
}
