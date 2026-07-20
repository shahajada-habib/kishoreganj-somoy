package com.prantosoft.newsportal.news;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Records a public (unauthenticated) article view, debounced per client so
 * a single reader cannot inflate the count by reloading.
 *
 * The debounce window is kept in memory (no schema change): a hashed
 * client IP + article id is remembered for one hour. This is intentionally
 * best-effort — the map is cleared on restart, which at worst lets a view
 * be counted again later — and never blocks the response.
 */
@Service
public class PublicViewService {

    private static final Duration WINDOW = Duration.ofHours(1);
    /** Sweep expired entries once the map grows past this size. */
    private static final int SWEEP_THRESHOLD = 10_000;

    private final NewsRepository newsRepository;
    private final Map<String, Instant> recentViews = new ConcurrentHashMap<>();

    public PublicViewService(NewsRepository newsRepository) {
        this.newsRepository = newsRepository;
    }

    /**
     * @return true if the article exists and is publicly visible (whether or
     *         not this particular hit incremented the count); false if there
     *         is no such published article (the caller returns 404).
     */
    @Transactional
    public boolean recordView(Long newsId, HttpServletRequest request) {
        boolean visible = newsRepository.findById(newsId)
                .filter(this::isPubliclyVisible)
                .isPresent();
        if (!visible) {
            return false;
        }

        String key = hashClientIp(clientIp(request)) + ":" + newsId;
        Instant now = Instant.now();

        Instant existingExpiry = recentViews.get(key);
        if (existingExpiry != null && existingExpiry.isAfter(now)) {
            return true; // within the debounce window — do not double-count
        }

        recentViews.put(key, now.plus(WINDOW));
        sweepIfNeeded(now);
        newsRepository.incrementViewCount(newsId);
        return true;
    }

    private void sweepIfNeeded(Instant now) {
        if (recentViews.size() <= SWEEP_THRESHOLD) {
            return;
        }
        recentViews.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }

    private boolean isPubliclyVisible(News news) {
        if (!NewsStatus.PUBLISHED.equals(news.getStatus())) {
            return false;
        }
        java.time.LocalDateTime publishDate = news.getPublishDate() != null
                ? news.getPublishDate()
                : news.getScheduledAt() != null ? news.getScheduledAt() : news.getCreatedAt();
        return publishDate == null || !publishDate.isAfter(java.time.LocalDateTime.now());
    }

    private String clientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr() == null ? "unknown" : request.getRemoteAddr();
    }

    private String hashClientIp(String clientIp) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(clientIp.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }
}
