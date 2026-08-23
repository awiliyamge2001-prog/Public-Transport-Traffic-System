package com.transport.traffic.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Document(collection = "incidents")
public class TrafficIncident {
    @Id
    private String id;
    private String title;
    private String location;
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
    private String status;   // ACTIVE, INVESTIGATING, RESOLVED
    private String description;
    private double latitude;
    private double longitude;
    private Date reportedAt;
    private int estimatedClearanceMinutes;

    public TrafficIncident() {
        this.reportedAt = new Date();
    }

    public TrafficIncident(String id, String title, String location, String severity, String status, String description, double latitude, double longitude, int estimatedClearanceMinutes) {
        this.id = id;
        this.title = title;
        this.location = location;
        this.severity = severity;
        this.status = status;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.reportedAt = new Date();
        this.estimatedClearanceMinutes = estimatedClearanceMinutes;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public Date getReportedAt() { return reportedAt; }
    public void setReportedAt(Date reportedAt) { this.reportedAt = reportedAt; }

    public int getEstimatedClearanceMinutes() { return estimatedClearanceMinutes; }
    public void setEstimatedClearanceMinutes(int estimatedClearanceMinutes) { this.estimatedClearanceMinutes = estimatedClearanceMinutes; }
}
