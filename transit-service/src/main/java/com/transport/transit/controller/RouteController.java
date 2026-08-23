package com.transport.transit.controller;

import com.transport.transit.model.TransitRoute;
import com.transport.transit.repository.RouteRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transit/routes")
@Tag(name = "Transit Routes", description = "Operations for managing bus, train, and metro routes")
public class RouteController {

    private final RouteRepository routeRepository;

    public RouteController(RouteRepository routeRepository) {
        this.routeRepository = routeRepository;
    }

    @GetMapping
    @Operation(summary = "Get all active transit routes")
    public List<TransitRoute> getAllRoutes(@RequestParam(required = false) String type) {
        if (type != null && !type.isEmpty()) {
            return routeRepository.findByTransportType(type.toUpperCase());
        }
        return routeRepository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get route details by ID")
    public ResponseEntity<TransitRoute> getRouteById(@PathVariable String id) {
        return routeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create a new transit route")
    public ResponseEntity<TransitRoute> createRoute(@RequestBody TransitRoute route) {
        if (route.getId() == null || route.getId().isEmpty()) {
            route.setId("route-" + UUID.randomUUID().toString().substring(0, 8));
        }
        TransitRoute saved = routeRepository.save(route);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing route")
    public ResponseEntity<TransitRoute> updateRoute(@PathVariable String id, @RequestBody TransitRoute routeUpdate) {
        return routeRepository.findById(id)
                .map(route -> {
                    if (routeUpdate.getName() != null) route.setName(routeUpdate.getName());
                    if (routeUpdate.getRouteNumber() != null) route.setRouteNumber(routeUpdate.getRouteNumber());
                    if (routeUpdate.getTransportType() != null) route.setTransportType(routeUpdate.getTransportType());
                    if (routeUpdate.getOrigin() != null) route.setOrigin(routeUpdate.getOrigin());
                    if (routeUpdate.getDestination() != null) route.setDestination(routeUpdate.getDestination());
                    if (routeUpdate.getDistanceKm() > 0) route.setDistanceKm(routeUpdate.getDistanceKm());
                    if (routeUpdate.getEstimatedDurationMinutes() > 0) route.setEstimatedDurationMinutes(routeUpdate.getEstimatedDurationMinutes());
                    if (routeUpdate.getStops() != null) route.setStops(routeUpdate.getStops());
                    route.setActive(routeUpdate.isActive());
                    return ResponseEntity.ok(routeRepository.save(route));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a transit route")
    public ResponseEntity<Void> deleteRoute(@PathVariable String id) {
        if (!routeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        routeRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
