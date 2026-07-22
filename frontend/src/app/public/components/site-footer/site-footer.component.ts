import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { NpCategory } from '../../services/public-news.service';
import { SiteSettingsService } from '../../services/site-settings.service';

/**
 * Public site footer: brand, contact/address, social links, the full
 * category list (CMS-driven, wrapped over two or three rows as the
 * wireframe notes ask for) and a dark copyright bar.
 */
@Component({
  selector: 'np-site-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="np-footer">
      <div class="np-container np-footer__main">
        <section class="np-footer__brand">
          <a class="np-footer__brand-link" [routerLink]="['/']">
            <img [src]="settings().logoUrl" alt="" width="48" height="48" aria-hidden="true">
            <span>
              <strong>{{ settings().siteName }}</strong>
              <small>{{ settings().tagline }}</small>
            </span>
          </a>
          <p class="np-footer__about">
            নির্ভরযোগ্য সংবাদ, বিশ্লেষণ ও নাগরিক কণ্ঠের ডিজিটাল প্ল্যাটফর্ম।
          </p>
        </section>

        <section class="np-footer__col">
          <h2 class="np-footer__heading">সম্পাদকীয়</h2>
          <nav class="np-footer__links" aria-label="সম্পাদকীয় তথ্য">
            <a routerLink="/journalists">সম্পাদক ও টিম</a>
            <a routerLink="/news">সর্বশেষ সংবাদ</a>
            <a href="/rss.xml">আরএসএস ফিড</a>
            <a href="/sitemap.xml">সাইটম্যাপ</a>
          </nav>
        </section>

        <section class="np-footer__col">
          <h2 class="np-footer__heading">যোগাযোগ করুন</h2>
          <address class="np-footer__address">
            @if (settings().address) {
              <span>{{ settings().address }}</span>
            }
            @if (settings().email) {
              <a [href]="'mailto:' + settings().email">{{ settings().email }}</a>
            }
            @if (settings().phone) {
              <a [href]="'tel:' + settings().phone">{{ settings().phone }}</a>
            }
            @if (!settings().address && !settings().email && !settings().phone) {
              <span class="np-footer__address-empty">শীঘ্রই যুক্ত হবে</span>
            }
          </address>
        </section>

        @if (settings().facebookUrl || settings().youtubeUrl || settings().twitterUrl || settings().instagramUrl) {
          <section class="np-footer__col">
            <h2 class="np-footer__heading">সোশ্যাল মিডিয়া</h2>
            <nav class="np-footer__social" aria-label="সোশ্যাল মিডিয়া">
              @if (settings().facebookUrl) {
                <a [href]="settings().facebookUrl" target="_blank" rel="noopener noreferrer" aria-label="ফেসবুক">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/>
                  </svg>
                  <span>ফেসবুক</span>
                </a>
              }
              @if (settings().youtubeUrl) {
                <a [href]="settings().youtubeUrl" target="_blank" rel="noopener noreferrer" aria-label="ইউটিউব">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M23 12s0-3.4-.4-5a2.6 2.6 0 0 0-1.8-1.8C19.2 4.7 12 4.7 12 4.7s-7.2 0-8.8.5A2.6 2.6 0 0 0 1.4 7C1 8.6 1 12 1 12s0 3.4.4 5a2.6 2.6 0 0 0 1.8 1.8c1.6.5 8.8.5 8.8.5s7.2 0 8.8-.5A2.6 2.6 0 0 0 22.6 17c.4-1.6.4-5 .4-5zM9.8 15.3V8.7l6 3.3-6 3.3z"/>
                  </svg>
                  <span>ইউটিউব</span>
                </a>
              }
              @if (settings().twitterUrl) {
                <a [href]="settings().twitterUrl" target="_blank" rel="noopener noreferrer" aria-label="এক্স">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M18.2 2H21l-6.4 7.3L22 22h-6l-4.7-6.1L5.9 22H3l6.9-7.8L2.3 2h6.2l4.2 5.6L18.2 2zm-1 18.3h1.6L7.9 3.6H6.2l11 16.7z"/>
                  </svg>
                  <span>এক্স</span>
                </a>
              }
              @if (settings().instagramUrl) {
                <a [href]="settings().instagramUrl" target="_blank" rel="noopener noreferrer" aria-label="ইনস্টাগ্রাম">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.8-.1zm0 5.3a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zm0 7.4a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8zm5.7-7.6a1.05 1.05 0 1 1-2.1 0 1.05 1.05 0 0 1 2.1 0z"/>
                  </svg>
                  <span>ইনস্টাগ্রাম</span>
                </a>
              }
            </nav>
          </section>
        }
      </div>

      @if (categories().length) {
        <div class="np-container np-footer__categories">
          <h2 class="np-footer__heading">সব বিভাগ</h2>
          <nav class="np-footer__category-links" aria-label="সব বিভাগ">
            <a [routerLink]="['/']">প্রচ্ছদ</a>
            <a routerLink="/news">সর্বশেষ</a>
            @for (category of categories(); track category.id) {
              <a [routerLink]="['/category', category.name]">{{ category.name }}</a>
            }
          </nav>
        </div>
      }

      <div class="np-footer__bar">
        <div class="np-container np-footer__bar-inner">
          <small>© {{ year }} {{ settings().siteName }}। সর্বস্বত্ব সংরক্ষিত।</small>
          <small>সম্পাদক ও প্রকাশক কর্তৃক প্রকাশিত।</small>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .np-footer {
      margin-top: var(--np-space-7);
      background: var(--np-bg-elevated);
      border-top: 1px solid var(--np-border);
    }

    .np-footer__main {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: var(--np-space-5);
      padding-block: var(--np-space-6);
    }

    .np-footer__brand-link {
      display: inline-flex;
      align-items: center;
      gap: var(--np-space-3);
      text-decoration: none;
    }

    .np-footer__brand-link img { border-radius: var(--np-radius-md); }

    .np-footer__brand-link span { display: flex; flex-direction: column; }

    .np-footer__brand-link strong {
      font-family: var(--np-font-heading);
      font-size: var(--np-size-h3);
      font-weight: var(--np-weight-bold);
      color: var(--np-brand);
    }

    .np-footer__brand-link small {
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      color: var(--np-text-muted);
    }

    .np-footer__about {
      margin: var(--np-space-3) 0 0;
      max-width: 42ch;
      font-family: var(--np-font-body);
      font-size: var(--np-size-body);
      line-height: var(--np-leading-normal);
      color: var(--np-text-secondary);
    }

    .np-footer__col { min-width: 0; }

    .np-footer__heading {
      margin: 0 0 var(--np-space-3);
      font-family: var(--np-font-heading);
      font-size: var(--np-size-body-lg);
      font-weight: var(--np-weight-bold);
      color: var(--np-text-primary);
    }

    .np-footer__links,
    .np-footer__address,
    .np-footer__social {
      display: flex;
      flex-direction: column;
      gap: var(--np-space-2);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-style: normal;
      color: var(--np-text-secondary);
    }

    .np-footer__links a,
    .np-footer__address a,
    .np-footer__social a {
      color: var(--np-text-secondary);
      text-decoration: none;
    }

    .np-footer__links a:hover,
    .np-footer__address a:hover,
    .np-footer__social a:hover { color: var(--np-brand); text-decoration: underline; }

    .np-footer__social a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      gap: var(--np-space-2);
    }

    .np-footer__social svg { color: var(--np-accent-dark); flex: 0 0 auto; }

    .np-footer__address-empty { color: var(--np-text-muted); font-style: italic; }

    /* All categories, wrapped over two or three rows */
    .np-footer__categories {
      padding-block: var(--np-space-4);
      border-top: 1px solid var(--np-border);
    }

    .np-footer__category-links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--np-space-2) var(--np-space-3);
    }

    .np-footer__category-links a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding-inline: var(--np-space-3);
      border: 1px solid var(--np-border);
      border-radius: var(--np-radius-pill);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-medium);
      color: var(--np-text-secondary);
      text-decoration: none;
    }

    .np-footer__category-links a:hover {
      border-color: var(--np-brand);
      color: var(--np-brand);
    }

    /* Dark bar */
    .np-footer__bar {
      background: var(--np-brand-dark);
      color: var(--np-brand-contrast);
    }

    .np-footer__bar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: var(--np-space-2);
      padding-block: var(--np-space-3);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
    }

    @media (max-width: 1024px) {
      .np-footer__main { grid-template-columns: 1fr 1fr; }
    }

    @media (max-width: 640px) {
      .np-footer__main { grid-template-columns: 1fr; gap: var(--np-space-4); }
    }
  `]
})
export class SiteFooterComponent {
  private readonly siteSettings = inject(SiteSettingsService);

  readonly categories = input<NpCategory[]>([]);
  protected readonly settings = this.siteSettings.settings;
  protected readonly year = new Intl.NumberFormat('bn-BD', { useGrouping: false }).format(new Date().getFullYear());

  constructor() {
    this.siteSettings.load();
  }
}
