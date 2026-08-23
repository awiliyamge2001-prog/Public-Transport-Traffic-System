package com.transport.gateway.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.*;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Collections;
import java.util.Enumeration;

@RestController
public class GatewayProxyController {

    @Value("${app.internal-api-key:secret-internal-key-2026}")
    private String internalApiKey;

    @Value("${app.services.auth:http://localhost:8081}")
    private String authServiceUrl;

    @Value("${app.services.transit:http://localhost:8082}")
    private String transitServiceUrl;

    @Value("${app.services.traffic:http://localhost:8083}")
    private String trafficServiceUrl;

    @Value("${app.services.ticketing:http://localhost:8084}")
    private String ticketingServiceUrl;

    @Value("${app.services.notification:http://localhost:8085}")
    private String notificationServiceUrl;

    private final RestTemplate restTemplate;

    public GatewayProxyController(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder.build();
    }

    @RequestMapping("/api/v1/**")
    public ResponseEntity<?> proxyRequest(HttpServletRequest request) throws IOException, URISyntaxException {
        String requestUri = request.getRequestURI();
        String queryString = request.getQueryString();

        String targetBaseUrl = determineTargetService(requestUri);
        if (targetBaseUrl == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("{\"error\": \"No microservice registered for path: " + requestUri + "\"}");
        }

        String targetFullUrl = targetBaseUrl + requestUri + (queryString != null ? "?" + queryString : "");
        URI targetUri = new URI(targetFullUrl);

        HttpHeaders headers = new HttpHeaders();
        Enumeration<String> headerNames = request.getHeaderNames();
        while (headerNames.hasMoreElements()) {
            String headerName = headerNames.nextElement();
            if (!headerName.equalsIgnoreCase("host") && !headerName.equalsIgnoreCase("content-length")) {
                headers.addAll(headerName, Collections.list(request.getHeaders(headerName)));
            }
        }

        // Attach internal API Key for backend microservice verification
        headers.set("X-API-KEY", internalApiKey);

        byte[] body = StreamUtils.copyToByteArray(request.getInputStream());
        HttpEntity<byte[]> entity = new HttpEntity<>(body, headers);
        HttpMethod httpMethod = HttpMethod.valueOf(request.getMethod());

        try {
            ResponseEntity<byte[]> response = restTemplate.exchange(targetUri, httpMethod, entity, byte[].class);
            HttpHeaders responseHeaders = new HttpHeaders();
            response.getHeaders().forEach(responseHeaders::put);
            return new ResponseEntity<>(response.getBody(), responseHeaders, response.getStatusCode());
        } catch (HttpStatusCodeException e) {
            HttpHeaders responseHeaders = new HttpHeaders();
            e.getResponseHeaders().forEach(responseHeaders::put);
            return new ResponseEntity<>(e.getResponseBodyAsByteArray(), responseHeaders, e.getStatusCode());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body("{\"error\": \"Failed to reach downstream microservice: " + e.getMessage() + "\"}");
        }
    }

    private String determineTargetService(String uri) {
        if (uri.startsWith("/api/v1/auth")) {
            return authServiceUrl;
        } else if (uri.startsWith("/api/v1/transit")) {
            return transitServiceUrl;
        } else if (uri.startsWith("/api/v1/traffic")) {
            return trafficServiceUrl;
        } else if (uri.startsWith("/api/v1/tickets")) {
            return ticketingServiceUrl;
        } else if (uri.startsWith("/api/v1/notifications")) {
            return notificationServiceUrl;
        }
        return null;
    }
}
