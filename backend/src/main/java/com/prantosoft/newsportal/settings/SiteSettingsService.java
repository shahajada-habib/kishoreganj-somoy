package com.prantosoft.newsportal.settings;

import com.prantosoft.newsportal.common.ContentSanitizer;
import com.prantosoft.newsportal.common.InputValidator;
import com.prantosoft.newsportal.security.CurrentUserService;

import org.springframework.stereotype.Service;

/**
 * Single-row site settings (name, tagline, logo, contact, social links).
 * The row always lives at a fixed id -- there is only ever one -- so reads
 * and writes both key off {@link #SINGLETON_ID} rather than a list.
 */
@Service
public class SiteSettingsService {

    private static final Long SINGLETON_ID = 1L;

    private static final int SHORT_MAX_LENGTH = 150;
    private static final int MEDIUM_MAX_LENGTH = 255;
    private static final int URL_MAX_LENGTH = 500;

    private final SiteSettingsRepository siteSettingsRepository;
    private final CurrentUserService currentUserService;
    private final ContentSanitizer sanitizer;
    private final InputValidator inputValidator;

    public SiteSettingsService(
            SiteSettingsRepository siteSettingsRepository,
            CurrentUserService currentUserService,
            ContentSanitizer sanitizer,
            InputValidator inputValidator) {
        this.siteSettingsRepository = siteSettingsRepository;
        this.currentUserService = currentUserService;
        this.sanitizer = sanitizer;
        this.inputValidator = inputValidator;
    }

    /**
     * Public read -- no auth required. Returns the saved row, or a default
     * (unsaved, matching what was previously hard-coded in the frontend) if
     * no admin has saved settings yet, so the site never looks broken
     * before the CMS form has been used for the first time.
     */
    public SiteSettings getSettings() {
        return siteSettingsRepository.findById(SINGLETON_ID).orElseGet(this::defaults);
    }

    public SiteSettings updateSettings(SiteSettings request) {
        currentUserService.requireEditorOrAdmin("update site settings");

        SiteSettings settings = siteSettingsRepository.findById(SINGLETON_ID).orElseGet(() -> {
            SiteSettings created = new SiteSettings();
            created.setId(SINGLETON_ID);
            return created;
        });

        settings.setSiteName(inputValidator.optional(sanitizer.plainText(request.getSiteName()), SHORT_MAX_LENGTH));
        settings.setTagline(inputValidator.optional(sanitizer.plainText(request.getTagline()), MEDIUM_MAX_LENGTH));
        settings.setLogoUrl(inputValidator.optional(request.getLogoUrl(), URL_MAX_LENGTH));
        settings.setPhone(inputValidator.optional(sanitizer.plainText(request.getPhone()), SHORT_MAX_LENGTH));
        settings.setEmail(inputValidator.optional(sanitizer.plainText(request.getEmail()), SHORT_MAX_LENGTH));
        settings.setAddress(inputValidator.optional(sanitizer.plainText(request.getAddress()), MEDIUM_MAX_LENGTH));
        settings.setFacebookUrl(inputValidator.optional(request.getFacebookUrl(), URL_MAX_LENGTH));
        settings.setYoutubeUrl(inputValidator.optional(request.getYoutubeUrl(), URL_MAX_LENGTH));
        settings.setTwitterUrl(inputValidator.optional(request.getTwitterUrl(), URL_MAX_LENGTH));
        settings.setInstagramUrl(inputValidator.optional(request.getInstagramUrl(), URL_MAX_LENGTH));

        return siteSettingsRepository.save(settings);
    }

    private SiteSettings defaults() {
        SiteSettings settings = new SiteSettings();
        settings.setId(SINGLETON_ID);
        settings.setSiteName("কিশোরগঞ্জ সময়");
        settings.setTagline("সবার আগে সত্য খবর");
        settings.setLogoUrl("/assets/brand/logo.svg");
        settings.setPhone("");
        settings.setEmail("");
        settings.setAddress("");
        settings.setFacebookUrl("");
        settings.setYoutubeUrl("");
        settings.setTwitterUrl("");
        settings.setInstagramUrl("");
        return settings;
    }
}
