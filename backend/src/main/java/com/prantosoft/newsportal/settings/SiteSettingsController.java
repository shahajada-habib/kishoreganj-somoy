package com.prantosoft.newsportal.settings;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SiteSettingsController {

    private final SiteSettingsService siteSettingsService;

    public SiteSettingsController(SiteSettingsService siteSettingsService) {
        this.siteSettingsService = siteSettingsService;
    }

    /**
     * Public read. Nothing in site settings is sensitive -- it is all
     * meant to be shown on the public site (name, tagline, logo, contact,
     * social links) -- so the admin form reads from this same endpoint
     * rather than needing a second authenticated one.
     */
    @GetMapping("/api/public/site-settings")
    public SiteSettings getSettings() {
        return siteSettingsService.getSettings();
    }

    @PutMapping("/api/site-settings")
    public SiteSettings updateSettings(@RequestBody SiteSettings request) {
        return siteSettingsService.updateSettings(request);
    }
}
