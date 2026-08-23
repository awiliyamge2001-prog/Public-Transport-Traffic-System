package com.transport.ticketing.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "fares")
public class FareRate {
    @Id
    private String id;
    private String transportType; // BUS, TRAIN
    private double baseFare;
    private double ratePerKm;

    public FareRate() {}

    public FareRate(String id, String transportType, double baseFare, double ratePerKm) {
        this.id = id;
        this.transportType = transportType;
        this.baseFare = baseFare;
        this.ratePerKm = ratePerKm;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTransportType() { return transportType; }
    public void setTransportType(String transportType) { this.transportType = transportType; }

    public double getBaseFare() { return baseFare; }
    public void setBaseFare(double baseFare) { this.baseFare = baseFare; }

    public double getRatePerKm() { return ratePerKm; }
    public void setRatePerKm(double ratePerKm) { this.ratePerKm = ratePerKm; }
}
