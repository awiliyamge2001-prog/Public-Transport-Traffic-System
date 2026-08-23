package com.transport.traffic.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Document(collection = "congestion")
public class CongestionZone {
    @Id
    private String id;
    private String zoneName;
    private String congestionLevel; // LOW, MODERATE, HEAVY, CRITICAL
    private double averageSpeedKmh;
    private int delayMinutes;
    private Date lastUpdated;

    public CongestionZone() {
        this.lastUpdated = new Date();
    }

    public CongestionZone(String id, String zoneName, String congestionLevel, double averageSpeedKmh, int delayMinutes) {
        this.id = id;
        this.zoneName = zoneName;
        this.congestionLevel = congestionLevel;
        this.averageSpeedKmh = averageSpeedKmh;
        this.delayMinutes = delayMinutes;
        this.lastUpdated = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getZoneName() { return zoneName; }
    public void setZoneName(String zoneName) { this.zoneName = zoneName; }

    public String getCongestionLevel() { return congestionLevel; }
    public void setCongestionLevel(String congestionLevel) { this.congestionLevel = congestionLevel; }

    public double getAverageSpeedKmh() { return averageSpeedKmh; }
    public void setAverageSpeedKmh(double averageSpeedKmh) { this.averageSpeedKmh = averageSpeedKmh; }

    public int getDelayMinutes() { return delayMinutes; }
    public void setDelayMinutes(int delayMinutes) { this.delayMinutes = delayMinutes; }

    public Date getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(Date lastUpdated) { this.lastUpdated = lastUpdated; }
}
