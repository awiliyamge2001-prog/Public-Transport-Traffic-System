package com.transport.transit.controller;

import com.transport.transit.model.Vehicle;
import com.transport.transit.repository.VehicleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transit/vehicles")
@Tag(name = "Vehicles & Fleet", description = "Operations for buses, trains, and fleet tracking")
public class VehicleController {

    private final VehicleRepository vehicleRepository;

    public VehicleController(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    @GetMapping
    @Operation(summary = "Get all vehicles or filter by status")
    public List<Vehicle> getAllVehicles(@RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return vehicleRepository.findByStatus(status.toUpperCase());
        }
        return vehicleRepository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get vehicle by ID")
    public ResponseEntity<Vehicle> getVehicleById(@PathVariable String id) {
        return vehicleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Register a new vehicle")
    public ResponseEntity<Vehicle> createVehicle(@RequestBody Vehicle vehicle) {
        if (vehicle.getId() == null || vehicle.getId().isEmpty()) {
            vehicle.setId("veh-" + UUID.randomUUID().toString().substring(0, 8));
        }
        Vehicle saved = vehicleRepository.save(vehicle);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/{id}/location")
    @Operation(summary = "Update vehicle live GPS location")
    public ResponseEntity<Vehicle> updateLocation(
            @PathVariable String id,
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(required = false) String locationName) {

        return vehicleRepository.findById(id)
                .map(vehicle -> {
                    vehicle.setCurrentLatitude(lat);
                    vehicle.setCurrentLongitude(lng);
                    if (locationName != null) vehicle.setCurrentLocation(locationName);
                    return ResponseEntity.ok(vehicleRepository.save(vehicle));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
