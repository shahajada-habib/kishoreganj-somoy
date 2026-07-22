import { Component, ElementRef, HostListener, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../auth/auth.service';
import { buildPublicDateLine } from '../../../shared/bangla-date.util';
import { NpCategory } from '../../services/public-news.service';
import { SiteSettingsService } from '../../services/site-settings.service';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

/**
 * Public site header: brand, search, date line, theme toggle and the
 * category navigation. Categories are passed in from the active-category
 * API rather than hard-coded, so the CMS drives the menu.
 *
 * The nav row is sticky and condenses once the page scrolls, matching the
 * wireframe note that the category bar gives way to a compact brand bar.
 */
@Component({
  selector: 'np-site-header',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, ThemeToggleComponent],
  template: `
    <header class="np-header" [class.np-header--scrolled]="scrolled()">
      <div class="np-header__top">
        <div class="np-container np-header__top-inner">
          <a class="np-header__brand" [routerLink]="['/']">
            <img [src]="settings().logoUrl" alt="" width="46" height="46" aria-hidden="true">
            <span class="np-header__brand-text">
              <strong>{{ settings().siteName }}</strong>
              <small>{{ settings().tagline }}</small>
            </span>
          </a>

          <div class="np-header__date" aria-label="আজকের তারিখ">
            <span class="np-header__date-main">{{ dateLine.gregorian }}</span>
            <span class="np-header__date-alt">
              <span>{{ englishDate }}</span>
              @if (dateLine.bengaliCalendar) {
                <span class="np-header__date-sep" aria-hidden="true">·</span>
                <span>{{ dateLine.bengaliCalendar }}</span>
              }
            </span>
          </div>

          <form class="np-header__search" (ngSubmit)="submitSearch()" role="search">
            <label class="np-visually-hidden" for="np-header-search">সংবাদ খুঁজুন</label>
            <input
              id="np-header-search"
              type="search"
              name="npSearch"
              [(ngModel)]="searchTerm"
              placeholder="সংবাদ খুঁজুন">
            <button type="submit" aria-label="খুঁজুন">
              <span aria-hidden="true">⌕</span>
            </button>
          </form>

          <div class="np-header__tools">
            <np-theme-toggle />
            @if (auth.isAuthenticated()) {
              <a class="np-header__account" routerLink="/admin">CMS</a>
            } @else {
              <a class="np-header__account" routerLink="/login">লগইন</a>
            }
          </div>
        </div>
      </div>

      <nav class="np-header__nav" aria-label="সংবাদ বিভাগ">
        <div class="np-container np-header__nav-inner">
          <a class="np-header__brand-mini" [routerLink]="['/']" [attr.aria-label]="settings().siteName + ' — প্রচ্ছদ'">
            <img [src]="settings().logoUrl" alt="" width="28" height="28" aria-hidden="true">
            <strong>{{ settings().siteName }}</strong>
          </a>

          <div class="np-header__nav-links">
            <a [routerLink]="['/']" routerLinkActive="np-header__nav-link--active"
               [routerLinkActiveOptions]="{ exact: true }" class="np-header__nav-link">প্রচ্ছদ</a>
            <a routerLink="/news" routerLinkActive="np-header__nav-link--active" class="np-header__nav-link">সর্বশেষ</a>
            @for (category of visibleCategories(); track category.id) {
              <a class="np-header__nav-link"
                 [attr.data-category]="category.slug"
                 [routerLink]="['/category', category.name]"
                 routerLinkActive="np-header__nav-link--active">{{ category.name }}</a>
            }
            <a routerLink="/journalists" routerLinkActive="np-header__nav-link--active" class="np-header__nav-link">আমাদের টিম</a>
          </div>

          @if (moreCategories().length) {
            <details class="np-header__more" #moreMenu>
              <summary class="np-header__nav-link np-header__more-toggle">
                আরও <span aria-hidden="true">▾</span>
              </summary>
              <div class="np-header__more-menu" role="menu">
                @for (category of moreCategories(); track category.id) {
                  <a class="np-header__more-link"
                     role="menuitem"
                     [attr.data-category]="category.slug"
                     [routerLink]="['/category', category.name]"
                     routerLinkActive="np-header__more-link--active"
                     (click)="moreMenu.open = false">{{ category.name }}</a>
                }
              </div>
            </details>
          }
        </div>
      </nav>
    </header>
  `,
  styles: [`
    /* Host box dissolves so .np-header becomes a direct child of the tall
       app shell — that is the sticky containing block, so the header can
       stay pinned across the whole page scroll. */
    :host { display: contents; }

    .np-visually-hidden {
      position: absolute;
      width: 1px; height: 1px;
      padding: 0; margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }

    /* .np-header dissolves too, so the nav's sticky containing block is the
       tall app shell (not the short header box). The tall top row then just
       scrolls away naturally while the compact nav stays pinned. */
    .np-header { display: contents; }

    /* -------- top row (scrolls away) --------
       Flex so the search can wrap to its own full-width line on small
       screens instead of overlapping the brand/tools. */
    .np-header__top {
      background: var(--np-bg-primary);
      border-bottom: 1px solid var(--np-border);
    }

    .np-header__top-inner {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--np-space-3) var(--np-space-4);
      padding-block: var(--np-space-4);
    }

    .np-header__brand {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      gap: var(--np-space-3);
      text-decoration: none;
      min-width: 0;
      margin-right: auto;
    }

    .np-header__brand img { border-radius: var(--np-radius-md); flex: 0 0 auto; }

    .np-header__brand-text { display: flex; flex-direction: column; min-width: 0; }

    .np-header__brand-text strong {
      font-family: var(--np-font-heading);
      font-size: var(--np-size-h2);
      font-weight: var(--np-weight-bold);
      line-height: var(--np-leading-tight);
      color: var(--np-brand);
      white-space: nowrap;
    }

    .np-header__brand-text small {
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      color: var(--np-text-muted);
      white-space: nowrap;
    }

    /* Date: bangla prominent, english/bongabdo small + muted, right-aligned. */
    .np-header__date {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
      text-align: right;
      font-family: var(--np-font-ui);
      flex: 0 0 auto;
    }

    .np-header__date-main {
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-semibold);
      color: var(--np-text-primary);
      white-space: nowrap;
    }

    .np-header__date-alt {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--np-space-1);
      font-size: 0.7rem;
      color: var(--np-text-muted);
    }

    .np-header__date-sep { color: var(--np-border-strong); }

    .np-header__tools {
      display: flex;
      align-items: center;
      gap: var(--np-space-2);
      flex: 0 0 auto;
    }

    .np-header__search {
      display: flex;
      align-items: center;
      flex: 0 0 auto;
      border: 1px solid var(--np-border-strong);
      border-radius: var(--np-radius-pill);
      background: var(--np-bg-elevated);
      overflow: hidden;
    }

    .np-header__search:focus-within { border-color: var(--np-brand); }

    .np-header__search input {
      width: 160px;
      min-width: 0;
      min-height: 44px;
      padding: 11px var(--np-space-3);
      border: 0;
      background: transparent;
      color: var(--np-text-primary);
      font-family: var(--np-font-ui);
      font-size: 0.875rem;
    }

    .np-header__search input:focus { outline: none; }

    .np-header__search button {
      flex: 0 0 auto;
      min-height: 44px;
      min-width: 44px;
      padding: 11px var(--np-space-3);
      border: 0;
      background: var(--np-brand);
      color: var(--np-brand-contrast);
      font-size: 1.05rem;
      line-height: 1;
      cursor: pointer;
    }

    .np-header__search button:hover { background: var(--np-brand-dark); }

    .np-header__account {
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
      min-height: 44px;
      padding-inline: var(--np-space-2);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-semibold);
      color: var(--np-link);
      text-decoration: none;
      white-space: nowrap;
    }

    .np-header__account:hover { color: var(--np-link-hover); text-decoration: underline; }

    /* -------- nav row: the sticky compact bar (logo + categories) -------- */
    .np-header__nav {
      position: sticky;
      top: 0;
      z-index: 30;
      background: var(--np-bg-elevated);
      border-bottom: 1px solid var(--np-border);
    }

    .np-header--scrolled .np-header__nav { box-shadow: var(--np-shadow-sm); }

    .np-header__nav-inner {
      display: flex;
      align-items: center;
      gap: var(--np-space-3);
      min-height: 48px;
    }

    /* Compact brand — always visible in the sticky nav so the identity is
       never lost on scroll. */
    .np-header__brand-mini {
      display: flex;
      align-items: center;
      min-height: 44px;
      gap: var(--np-space-2);
      flex: 0 0 auto;
      margin-right: var(--np-space-2);
      text-decoration: none;
      color: var(--np-brand);
      font-family: var(--np-font-heading);
      white-space: nowrap;
    }

    .np-header__brand-mini img { border-radius: var(--np-radius-sm); flex: 0 0 auto; }
    .np-header__brand-mini strong { font-size: 0.95rem; font-weight: var(--np-weight-bold); }

    .np-header__nav-links {
      display: flex;
      align-items: center;
      gap: var(--np-space-1);
      overflow-x: auto;
      scrollbar-width: none;
    }

    .np-header__nav-links::-webkit-scrollbar { display: none; }

    .np-header__nav-link {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 12px var(--np-space-3);
      font-family: var(--np-font-ui);
      font-size: 0.9rem;
      font-weight: var(--np-weight-semibold);
      color: var(--np-text-secondary);
      text-decoration: none;
      white-space: nowrap;
      border-bottom: 2px solid transparent;
    }

    .np-header__nav-link:hover { color: var(--np-brand); }

    /* Active link tints to the category's family colour (falls back to
       brand for প্রচ্ছদ / সর্বশেষ / আমাদের টিম, which carry no category). */
    .np-header__nav-link--active {
      color: var(--np-badge-accent, var(--np-brand));
      border-bottom-color: var(--np-badge-accent, var(--np-brand));
    }

    /* -------- "আরও" overflow menu -------- */
    .np-header__more {
      position: relative;
      flex: 0 0 auto;
      margin-left: auto;
    }

    .np-header__more-toggle {
      display: inline-flex;
      align-items: center;
      gap: var(--np-space-1);
      cursor: pointer;
      list-style: none;
      user-select: none;
    }

    .np-header__more-toggle::-webkit-details-marker { display: none; }

    .np-header__more[open] .np-header__more-toggle { color: var(--np-brand); }

    .np-header__more-menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      z-index: 30;
      display: grid;
      grid-template-columns: repeat(2, minmax(150px, 1fr));
      gap: 2px;
      padding: var(--np-space-2);
      background: var(--np-bg-elevated);
      border: 1px solid var(--np-border);
      border-radius: var(--np-radius-md);
      box-shadow: var(--np-shadow-md);
    }

    .np-header__more-link {
      display: flex;
      align-items: center;
      min-height: 44px;
      padding: 10px 12px;
      border-radius: var(--np-radius-sm);
      font-family: var(--np-font-ui);
      font-size: 0.875rem;
      font-weight: var(--np-weight-medium);
      color: var(--np-text-secondary);
      text-decoration: none;
      white-space: nowrap;
    }

    .np-header__more-link:hover {
      background: var(--np-bg-subtle);
      color: var(--np-brand);
    }

    .np-header__more-link--active { color: var(--np-badge-accent, var(--np-brand)); }

    @media (max-width: 640px) {
      .np-header__more-menu { grid-template-columns: 1fr; right: -8px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .np-header__top { transition: none; }
    }

    /* -------- tablet -------- */
    @media (max-width: 1024px) {
      /* Search drops to its own full-width line; date sits with it. */
      .np-header__search { order: 5; flex: 1 1 100%; }
      .np-header__search input { width: 100%; }
    }

    /* -------- mobile: no overlap --------
       Row 1: brand (left) + tools (right). Row 2: full-width search.
       Date is hidden to save space. Every item is width-constrained so
       nothing bleeds over its neighbour at 375/390/430px. */
    @media (max-width: 767px) {
      .np-header__top-inner { padding-block: var(--np-space-3); gap: var(--np-space-2) var(--np-space-3); }
      .np-header__date { display: none; }
      .np-header__brand { gap: var(--np-space-2); flex: 1 1 auto; }
      .np-header__brand img { width: 38px; height: 38px; }
      .np-header__brand-text strong { font-size: var(--np-size-h3); }
      .np-header__brand-text small { display: none; }
      .np-header__tools { flex: 0 0 auto; }
      .np-header__account { padding-inline: var(--np-space-1); }
    }

    /* On the smallest phones, drop the nav's compact brand *name* (keep the
       icon) so category links get the room. */
    @media (max-width: 560px) {
      .np-header__brand-mini strong { display: none; }
    }
  `]
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly siteSettings = inject(SiteSettingsService);
  protected readonly auth = inject(AuthService);

  protected readonly settings = this.siteSettings.settings;

  readonly categories = input<NpCategory[]>([]);

  /** How many categories stay directly visible in the nav bar. */
  private static readonly VISIBLE_NAV_CATEGORIES = 8;

  protected readonly visibleCategories = computed(() =>
    this.categories().slice(0, SiteHeaderComponent.VISIBLE_NAV_CATEGORIES)
  );

  protected readonly moreCategories = computed(() =>
    this.categories().slice(SiteHeaderComponent.VISIBLE_NAV_CATEGORIES)
  );

  protected searchTerm = '';
  protected readonly scrolled = signal(false);
  protected readonly dateLine = buildPublicDateLine();
  protected readonly englishDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  constructor() {
    this.siteSettings.load();
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 120);
  }

  /** Close the "আরও" menu when clicking anywhere outside it. */
  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: Event): void {
    const open = this.host.nativeElement.querySelector('details.np-header__more[open]');
    if (open && !open.contains(event.target as Node)) {
      open.removeAttribute('open');
    }
  }

  protected submitSearch(): void {
    const query = this.searchTerm.trim();
    void this.router.navigate(['/news'], { queryParams: query ? { q: query } : {} });
  }
}
