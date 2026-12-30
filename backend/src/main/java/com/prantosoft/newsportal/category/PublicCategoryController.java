package com.prantosoft.newsportal.category;

import java.util.List;

import com.prantosoft.newsportal.news.NewsResponseDto;
import com.prantosoft.newsportal.news.NewsService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PublicCategoryController {

    private final CategoryRepository categoryRepository;
    private final NewsService newsService;

    public PublicCategoryController(CategoryRepository categoryRepository, NewsService newsService) {
        this.categoryRepository = categoryRepository;
        this.newsService = newsService;
    }

    @GetMapping("/api/public/categories/active")
    public List<Category> getActiveCategories() {
        return categoryRepository.findByStatusOrderByIdAsc("active");
    }

    // Accepts either a numeric category id or a slug/name (see
    // NewsService.resolvePublicCategory), matching both id-based and
    // name-based category news lookups mobile clients use.
    @GetMapping("/api/public/categories/{value}/news")
    public List<NewsResponseDto> getCategoryNews(@PathVariable String value) {
        return newsService.getPublishedNewsByCategory(value);
    }
}
