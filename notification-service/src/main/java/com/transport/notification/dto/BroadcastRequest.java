package com.transport.notification.dto;

import jakarta.validation.constraints.NotBlank;

public class BroadcastRequest {
    private String type = "TRAFFIC_ALERT";

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    private String channel = "PUSH";

    public BroadcastRequest() {}

    public BroadcastRequest(String type, String title, String message, String channel) {
        this.type = type;
        this.title = title;
        this.message = message;
        this.channel = channel;
    }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }
}
