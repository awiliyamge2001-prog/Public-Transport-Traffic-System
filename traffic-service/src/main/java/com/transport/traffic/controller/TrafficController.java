package com.transport.traffic.controller;

import com.transport.traffic.model.CongestionZone;
import com.transport.traffic.model.TrafficIncident;
import com.transport.traffic.repository.CongestionRepository;
import com.transport.traffic.repository.TrafficIncidentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/traffic")
@Tag(name = "Traffic & Incident Monitoring", description = "Operations for road incidents, congestion, and traffic updates")
public class TrafficController {

    private final TrafficIncidentRepository incidentRepository;
    private final CongestionRepository congestionRepository;

    public TrafficController(TrafficIncidentRepository incidentRepository, CongestionRepository congestionRepository) {
        this.incidentRepository = incidentRepository;
        this.congestionRepository = congestionRepository;
    }

    // Incidents
    @GetMapping("/incidents")
    @Operation(summary = "Get list of all road traffic incidents")
    public List<TrafficIncident> getAllIncidents(@RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return incidentRepository.findByStatus(status.toUpperCase());
        }
        return incidentRepository.findAll();
    }

    @GetMapping("/incidents/{id}")
    @Operation(summary = "Get incident details by ID")
    public ResponseEntity<TrafficIncident> getIncidentById(@PathVariable String id) {
        return incidentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/incidents")
    @Operation(summary = "Report a new traffic incident or hazard")
    public ResponseEntity<TrafficIncident> createIncident(@RequestBody TrafficIncident incident) {
        if (incident.getId() == null || incident.getId().isEmpty()) {
            incident.setId("inc-" + UUID.randomUUID().toString().substring(0, 8));
        }
        if (incident.getReportedAt() == null) {
            incident.setReportedAt(new Date());
        }
        TrafficIncident saved = incidentRepository.save(incident);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/incidents/{id}/status")
    @Operation(summary = "Update status of an incident (ACTIVE, RESOLVED, etc.)")
    public ResponseEntity<TrafficIncident> updateStatus(@PathVariable String id, @RequestParam String status) {
        return incidentRepository.findById(id)
                .map(inc -> {
                    inc.setStatus(status.toUpperCase());
                    return ResponseEntity.ok(incidentRepository.save(inc));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/incidents/{id}")
    @Operation(summary = "Delete an incident record")
    public ResponseEntity<Void> deleteIncident(@PathVariable String id) {
        if (!incidentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        incidentRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Congestion Zones
    @GetMapping("/congestion")
    @Operation(summary = "Get live traffic congestion data across monitored zones")
    public List<CongestionZone> getAllCongestion(@RequestParam(required = false) String level) {
        if (level != null && !level.isEmpty()) {
            return congestionRepository.findByCongestionLevel(level.toUpperCase());
        }
        return congestionRepository.findAll();
    }

    @PostMapping("/congestion")
    @Operation(summary = "Add or update congestion report for a road zone")
    public ResponseEntity<CongestionZone> saveCongestion(@RequestBody CongestionZone zone) {
        if (zone.getId() == null || zone.getId().isEmpty()) {
            zone.setId("cong-" + UUID.randomUUID().toString().substring(0, 8));
        }
        zone.setLastUpdated(new Date());
        CongestionZone saved = congestionRepository.save(zone);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // Summary / Overview
    @GetMapping("/summary")
    @Operation(summary = "Get high-level summary of city-wide traffic condition")
    public Map<String, Object> getTrafficSummary() {
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalActiveIncidents", incidentRepository.findByStatus("ACTIVE").size());
        summary.put("totalMonitoredZones", congestionRepository.count());
        summary.put("criticalCongestionZones", congestionRepository.findByCongestionLevel("CRITICAL").size());
        summary.put("timestamp", new Date());
        return summary;
    }
}
