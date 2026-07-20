import { Component, ElementRef, HostListener, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../auth/auth.service';
import { buildPublicDateLine } from '../../../shared/bangla-date.util';
import { NpCategory } from '../../services/public-news.service';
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

          <a class="np-header__brand" [routerLink]="['/']">
            <img src="/assets/brand/logo.svg" alt="" width="46" height="46" aria-hidden="true">
            <span class="np-header__brand-text">
              <strong>কিশোরগঞ্জ সময়</strong>
              <small>সবার আগে সত্য খবর</small>
            </span>
          </a>

          <div class="np-header__actions">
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
            <np-theme-toggle />
            @if (auth.isAuthenticated()) {
              <a class="np-header__account" routerLink="/admin">CMS →</a>
            } @else {
              <a class="np-header__account" routerLink="/login">লগইন</a>
            }
          </div>
        </div>
      </div>

      <nav class="np-header__nav" aria-label="সংবাদ বিভাগ">
        <div class="np-container np-header__nav-inner">
          <a class="np-header__brand-mini" [routerLink]="['/']" aria-hidden="true" tabindex="-1">
            <img src="/assets/brand/logo.svg" alt="" width="28" height="28">
            <strong>কিশোরগঞ্জ সময়</strong>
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
    .np-visually-hidden {
      position: absolute;
      width: 1px; height: 1px;
      padding: 0; margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }

    .np-header {
      background: var(--np-bg-primary);
      border-bottom: 1px solid var(--np-border);
    }

    /* -------- top row -------- */
    .np-header__top-inner {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: var(--np-space-4);
      padding-block: var(--np-space-4);
    }

    .np-header__date {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      color: var(--np-text-secondary);
      min-width: 0;
    }

    .np-header__date-main { font-weight: var(--np-weight-semibold); }

    .np-header__date-alt {
      display: flex;
      flex-wrap: wrap;
      gap: var(--np-space-1);
      color: var(--np-text-muted);
    }

    .np-header__date-sep { color: var(--np-border-strong); }

    .np-header__brand {
      display: inline-flex;
      align-items: center;
      gap: var(--np-space-3);
      text-decoration: none;
      justify-self: center;
    }

    .np-header__brand img { border-radius: var(--np-radius-md); }

    .np-header__brand-text { display: flex; flex-direction: column; }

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
    }

    .np-header__actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--np-space-3);
      min-width: 0;
    }

    .np-header__search {
      display: flex;
      align-items: center;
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

    /* -------- nav row (sticky) -------- */
    .np-header__nav {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--np-bg-elevated);
      border-top: 1px solid var(--np-border);
      border-bottom: 1px solid var(--np-border);
    }

    .np-header--scrolled .np-header__nav { box-shadow: var(--np-shadow-sm); }

    .np-header__nav-inner {
      display: flex;
      align-items: center;
      gap: var(--np-space-3);
      min-height: 48px;
    }

    /* Compact brand slides in only once the tall header has scrolled away */
    .np-header__brand-mini {
      display: flex;
      align-items: center;
      gap: var(--np-space-2);
      text-decoration: none;
      color: var(--np-brand);
      font-family: var(--np-font-heading);
      white-space: nowrap;
      max-width: 0;
      opacity: 0;
      overflow: hidden;
      transition: max-width 220ms ease, opacity 160ms ease;
    }

    .np-header--scrolled .np-header__brand-mini {
      max-width: 240px;
      opacity: 1;
      margin-right: var(--np-space-2);
    }

    .np-header__brand-mini img { border-radius: var(--np-radius-sm); }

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
      .np-header__brand-mini { transition: none; }
    }

    /* -------- tablet / mobile -------- */
    @media (max-width: 1024px) {
      .np-header__top-inner {
        grid-template-columns: 1fr auto;
        row-gap: var(--np-space-3);
      }
      .np-header__date { grid-row: 2; grid-column: 1 / -1; }
      .np-header__brand { justify-self: start; }
    }

    @media (max-width: 640px) {
      .np-header__top-inner { padding-block: var(--np-space-3); }
      .np-header__brand-text strong { font-size: var(--np-size-h3); }
      .np-header__search input { width: 110px; }
    }
  `]
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly auth = inject(AuthService);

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
