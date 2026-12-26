package com.abroadly.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class RateLimitFilter extends OncePerRequestFilter {
    private static final int AUTH_LIMIT_PER_MIN = 10;
    private static final int API_LIMIT_PER_MIN = 120;
    private static final int MAX_TRACKED_KEYS = 10_000;

    private record Window(long minuteBucket, AtomicInteger count) {}

    private final Map<String, Window> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        if ("/actuator/health".equals(path) || "OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        if (buckets.size() > MAX_TRACKED_KEYS) {
            long currentMinute = Instant.now().getEpochSecond() / 60;
            buckets.entrySet().removeIf(e -> e.getValue().minuteBucket() < currentMinute);
        }

        boolean isAuthRoute = path.startsWith("/api/v1/auth/");
        int limit = isAuthRoute ? AUTH_LIMIT_PER_MIN : API_LIMIT_PER_MIN;
        String ip = resolveClientIp(request);
        String key = (isAuthRoute ? "auth:" : "api:") + ip;
        long currentMinute = Instant.now().getEpochSecond() / 60;

        Window window = buckets.compute(key, (k, existing) -> {
            if (existing == null || existing.minuteBucket() != currentMinute) {
                return new Window(currentMinute, new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });

        if (window.count().get() > limit) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", "60");
            response.getWriter().write("{\"error\":\"Too many requests. Please try again in a minute.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private static String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
    }
}
