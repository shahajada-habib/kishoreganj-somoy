package com.prantosoft.newsportal.news;

import com.prantosoft.newsportal.reaction.ReactionRequestDto;
import com.prantosoft.newsportal.reaction.ReactionResponseDto;
import com.prantosoft.newsportal.reaction.ReactionService;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/news")
public class PublicNewsController {

    private final NewsService newsService;
    private final ReactionService reactionService;
    private final PublicViewService publicViewService;

    public PublicNewsController(NewsService newsService, ReactionService reactionService,
            PublicViewService publicViewService) {
        this.newsService = newsService;
        this.reactionService = reactionService;
        this.publicViewService = publicViewService;
    }

    @GetMapping
    public Object getPublishedNews(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return newsService.getPublishedNews(page, size);
    }

    @GetMapping("/search")
    public Object searchPublishedNews(
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {
        return newsService.searchPublishedNews(q, page, size);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<NewsResponseDto> getPublishedNewsBySlug(@PathVariable String slug) {
        return newsService.getPublishedNewsBySlug(slug)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{newsId}/reaction")
    public ReactionResponseDto reactToNews(
            @PathVariable Long newsId,
            @RequestBody ReactionRequestDto request,
            HttpServletRequest servletRequest) {
        return reactionService.react(newsId, request, servletRequest);
    }

    /**
     * Records an anonymous read. Debounced per client IP + article for an
     * hour, so reloads do not inflate the count. Returns 204 on success,
     * 404 if the article is not a published/visible story.
     *
     * Accepts both POST and PATCH: the web frontend calls this with POST,
     * while the Android client calls it with PATCH.
     */
    @RequestMapping(value = "/{newsId}/view", method = { RequestMethod.POST, RequestMethod.PATCH })
    public ResponseEntity<Void> recordView(
            @PathVariable Long newsId,
            HttpServletRequest servletRequest) {
        return publicViewService.recordView(newsId, servletRequest)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}
