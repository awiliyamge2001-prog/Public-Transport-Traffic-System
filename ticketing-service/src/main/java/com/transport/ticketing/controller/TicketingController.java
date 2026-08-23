package com.transport.ticketing.controller;

import com.transport.ticketing.dto.BookingRequest;
import com.transport.ticketing.model.FareRate;
import com.transport.ticketing.model.Ticket;
import com.transport.ticketing.repository.FareRepository;
import com.transport.ticketing.repository.TicketRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tickets")
@Tag(name = "Ticketing & Booking", description = "Ticket reservations, QR pass validation, and fare calculation")
public class TicketingController {

    private final TicketRepository ticketRepository;
    private final FareRepository fareRepository;

    public TicketingController(TicketRepository ticketRepository, FareRepository fareRepository) {
        this.ticketRepository = ticketRepository;
        this.fareRepository = fareRepository;
    }

    @PostMapping("/book")
    @Operation(summary = "Book a new digital transit ticket")
    public ResponseEntity<Ticket> bookTicket(@Valid @RequestBody BookingRequest request) {
        // Calculate fare
        double fare = calculateFare(request.getTransportType(), request.getDistanceKm());

        Ticket ticket = new Ticket();
        ticket.setId("tkt-" + UUID.randomUUID().toString().substring(0, 8));
        ticket.setUserId(request.getUserId());
        ticket.setRouteId(request.getRouteId());
        ticket.setTransportType(request.getTransportType());
        ticket.setOrigin(request.getOrigin());
        ticket.setDestination(request.getDestination());
        ticket.setDistanceKm(request.getDistanceKm());
        ticket.setFareAmount(fare);
        ticket.setStatus("VALID");
        ticket.setBookingDate(new Date());
        ticket.setValidUntil(new Date(System.currentTimeMillis() + 86400000L)); // 24h validity
        ticket.setQrCode("QR-" + ticket.getId().toUpperCase() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase());

        Ticket saved = ticketRepository.save(ticket);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get ticket details by ticket ID")
    public ResponseEntity<Ticket> getTicketById(@PathVariable String id) {
        return ticketRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all tickets for a specific user")
    public List<Ticket> getUserTickets(@PathVariable String userId) {
        return ticketRepository.findByUserId(userId);
    }

    @PostMapping("/{id}/validate")
    @Operation(summary = "Validate and mark a ticket as USED at gate/terminal")
    public ResponseEntity<?> validateTicket(@PathVariable String id) {
        return ticketRepository.findById(id)
                .map(ticket -> {
                    if (!"VALID".equals(ticket.getStatus())) {
                        return ResponseEntity.badRequest().body("{\"error\": \"Ticket is not valid (Current status: " + ticket.getStatus() + ")\"}");
                    }
                    if (ticket.getValidUntil().before(new Date())) {
                        ticket.setStatus("EXPIRED");
                        ticketRepository.save(ticket);
                        return ResponseEntity.badRequest().body("{\"error\": \"Ticket has expired\"}");
                    }
                    ticket.setStatus("USED");
                    Ticket updated = ticketRepository.save(ticket);
                    return ResponseEntity.ok(updated);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel a valid ticket")
    public ResponseEntity<?> cancelTicket(@PathVariable String id) {
        return ticketRepository.findById(id)
                .map(ticket -> {
                    if (!"VALID".equals(ticket.getStatus())) {
                        return ResponseEntity.badRequest().body("{\"error\": \"Only VALID tickets can be cancelled\"}");
                    }
                    ticket.setStatus("CANCELLED");
                    return ResponseEntity.ok(ticketRepository.save(ticket));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/fares")
    @Operation(summary = "Get current fare rate structures")
    public List<FareRate> getAllFares() {
        return fareRepository.findAll();
    }

    @GetMapping("/fares/estimate")
    @Operation(summary = "Estimate fare for a journey")
    public ResponseEntity<?> estimateFare(@RequestParam String transportType, @RequestParam double distanceKm) {
        double fare = calculateFare(transportType, distanceKm);
        return ResponseEntity.ok("{\"transportType\": \"" + transportType + "\", \"distanceKm\": " + distanceKm + ", \"estimatedFare\": " + fare + "}");
    }

    private double calculateFare(String transportType, double distanceKm) {
        String type = transportType != null ? transportType.toUpperCase() : "BUS";
        return fareRepository.findByTransportType(type)
                .map(rate -> Math.round((rate.getBaseFare() + (rate.getRatePerKm() * distanceKm)) * 100.0) / 100.0)
                .orElseGet(() -> Math.round((30.0 + (4.0 * distanceKm)) * 100.0) / 100.0);
    }
}
