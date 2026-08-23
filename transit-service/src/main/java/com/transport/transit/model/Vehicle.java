package com.transport.transit.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "vehicles")
public class Vehicle {
    @Id
    private String id;
    private String registrationNumber;
    private String type; // BUS, TRAIN, VAN
    private int capacity;
    private String currentLocation;
    private String status; // IN_SERVICE, MAINTENANCE, DELAYED, OFF_DUTY
    private double currentLatitude;
    private double currentLongitude;

    public Vehicle() {}

    public Vehicle(String id, String registrationNumber, String type, int capacity, String currentLocation, String status, double currentLatitude, double currentLongitude) {
        this.id = id;
        this.registrationNumber = registrationNumber;
        this.type = type;
        this.capacity = capacity;
        this.currentLocation = currentLocation;
        this.status = status;
        this.currentLatitude = currentLatitude;
        this.currentLongitude = currentLongitude;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }

    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public double getCurrentLatitude() { return currentLatitude; }
    public void setCurrentLatitude(double currentLatitude) { this.currentLatitude = currentLatitude; }

    public double getCurrentLongitude() { return currentLongitude; }
    public void setCurrentLongitude(double currentLongitude) { this.currentLongitude = currentLongitude; }
}
