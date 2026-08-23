package com.transport.notification.dto;

import jakarta.validation.constraints.NotBlank;

public class NotificationRequest {
    @NotBlank(message = "User ID is required")
    private String userId;

    private String type = "SYSTEM";

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    private String channel = "PUSH"; // PUSH, SMS, EMAIL

    public NotificationRequest() {}

    public NotificationRequest(String userId, String type, String title, String message, String channel) {
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.channel = channel;
    }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }
}
