package com.transport.gateway.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class RateLimiterFilter extends OncePerRequestFilter {

    @Value("${app.rate-limit.requests-per-minute:100}")
    private int maxRequestsPerMinute;

    private static class ClientRequestCount {
        long windowStartTime;
        AtomicInteger count;

        ClientRequestCount(long startTime) {
            this.windowStartTime = startTime;
            this.count = new AtomicInteger(1);
        }
    }

    private final Map<String, ClientRequestCount> clientCounts = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String clientIp = getClientIp(request);
        long currentTime = System.currentTimeMillis();

        ClientRequestCount requestCount = clientCounts.compute(clientIp, (key, existing) -> {
            if (existing == null || (currentTime - existing.windowStartTime) > 60_000) {
                return new ClientRequestCount(currentTime);
            } else {
                existing.count.incrementAndGet();
                return existing;
            }
        });

        if (requestCount.count.get() > maxRequestsPerMinute) {
            response.setStatus(429); // HTTP 429 Too Many Requests
            response.setContentType("application/json");
            response.setHeader("Retry-After", "60");
            response.getWriter().write("{\"error\": \"Rate limit exceeded. Maximum " + maxRequestsPerMinute + " requests per minute allowed.\", \"status\": 429}");
            return;
        }

        response.setHeader("X-RateLimit-Limit", String.valueOf(maxRequestsPerMinute));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(Math.max(0, maxRequestsPerMinute - requestCount.count.get())));

        filterChain.doFilter(request, response);
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
