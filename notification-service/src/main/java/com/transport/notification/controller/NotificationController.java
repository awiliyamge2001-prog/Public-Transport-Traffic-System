package com.transport.notification.controller;

import com.transport.notification.dto.BroadcastRequest;
import com.transport.notification.dto.NotificationRequest;
import com.transport.notification.model.Notification;
import com.transport.notification.repository.NotificationRepository;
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
@RequestMapping("/api/v1/notifications")
@Tag(name = "Notifications & Alerts", description = "Operations for sending, receiving and managing alerts and notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @PostMapping("/send")
    @Operation(summary = "Send notification to a specific user")
    public ResponseEntity<Notification> sendNotification(@Valid @RequestBody NotificationRequest request) {
        Notification notif = new Notification(
                "notif-" + UUID.randomUUID().toString().substring(0, 8),
                request.getUserId(),
                request.getType(),
                request.getTitle(),
                request.getMessage(),
                request.getChannel()
        );
        Notification saved = notificationRepository.save(notif);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/broadcast")
    @Operation(summary = "Broadcast alert to all commuters (Traffic / Weather / System)")
    public ResponseEntity<Notification> broadcastAlert(@Valid @RequestBody BroadcastRequest request) {
        Notification notif = new Notification(
                "notif-bcast-" + UUID.randomUUID().toString().substring(0, 8),
                "ALL",
                request.getType(),
                request.getTitle(),
                request.getMessage(),
                request.getChannel()
        );
        Notification saved = notificationRepository.save(notif);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get all notifications for a specific user (including broadcasts)")
    public List<Notification> getUserNotifications(@PathVariable String userId) {
        return notificationRepository.findByUserIdOrUserId(userId, "ALL");
    }

    @GetMapping("/all")
    @Operation(summary = "Get all system notifications (Admin)")
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<Notification> markAsRead(@PathVariable String id) {
        return notificationRepository.findById(id)
                .map(n -> {
                    n.setRead(true);
                    return ResponseEntity.ok(notificationRepository.save(n));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete notification by ID")
    public ResponseEntity<Void> deleteNotification(@PathVariable String id) {
        if (!notificationRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        notificationRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
