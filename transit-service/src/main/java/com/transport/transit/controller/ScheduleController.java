package com.transport.transit.controller;

import com.transport.transit.model.Schedule;
import com.transport.transit.repository.ScheduleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/transit/schedules")
@Tag(name = "Transit Schedules", description = "Operations for timetable and schedule management")
public class ScheduleController {

    private final ScheduleRepository scheduleRepository;

    public ScheduleController(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    @GetMapping
    @Operation(summary = "Get all transit schedules")
    public List<Schedule> getAllSchedules(@RequestParam(required = false) String routeId) {
        if (routeId != null && !routeId.isEmpty()) {
            return scheduleRepository.findByRouteId(routeId);
        }
        return scheduleRepository.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get schedule by ID")
    public ResponseEntity<Schedule> getScheduleById(@PathVariable String id) {
        return scheduleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Add a new departure schedule")
    public ResponseEntity<Schedule> createSchedule(@RequestBody Schedule schedule) {
        if (schedule.getId() == null || schedule.getId().isEmpty()) {
            schedule.setId("sch-" + UUID.randomUUID().toString().substring(0, 8));
        }
        Schedule saved = scheduleRepository.save(schedule);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a departure schedule")
    public ResponseEntity<Void> deleteSchedule(@PathVariable String id) {
        if (!scheduleRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        scheduleRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
