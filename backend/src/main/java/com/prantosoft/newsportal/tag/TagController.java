package com.prantosoft.newsportal.tag;

import java.util.List;

import com.prantosoft.newsportal.news.NewsResponseDto;
import com.prantosoft.newsportal.news.NewsService;
import com.prantosoft.newsportal.security.CurrentUserService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TagController {

    private final TagRepository tagRepository;
    private final CurrentUserService currentUserService;
    private final NewsService newsService;

    public TagController(TagRepository tagRepository, CurrentUserService currentUserService, NewsService newsService) {
        this.tagRepository = tagRepository;
        this.currentUserService = currentUserService;
        this.newsService = newsService;
    }

    @GetMapping("/api/public/tags")
    public List<String> publicTags() {
        return tagRepository.findPublicPublishedTagNames(com.prantosoft.newsportal.news.NewsStatus.PUBLISHED);
    }

    @GetMapping("/api/public/tags/{name}/news")
    public List<NewsResponseDto> getTagNews(@PathVariable String name) {
        return newsService.getPublishedNewsByTag(name);
    }

    @GetMapping("/api/admin/tags")
    public List<TagSummaryDto> adminTags() {
        currentUserService.requireEditorOrAdmin("view tags");
        return tagRepository.findAllWithArticleCount().stream()
                .map((row) -> new TagSummaryDto((String) row[0], ((Number) row[1]).longValue()))
                .toList();
    }
}
