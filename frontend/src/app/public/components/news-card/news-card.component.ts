import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BylineComponent } from '../byline/byline.component';
import { CategoryBadgeComponent, NpCategoryKey } from '../category-badge/category-badge.component';

export type NpNewsCardVariant = 'default' | 'featured' | 'horizontal' | 'compact' | 'line';

/** Branded fallback shown when a story has no image or the image fails. */
const NP_PLACEHOLDER_IMAGE = '/assets/news-placeholder.svg';

/**
 * News teaser card. Composes CategoryBadge + Byline. Layout is driven by
 * the `variant` input via a data-variant attribute:
 *  - default:    vertical image-top card
 *  - featured:   large hero-style card (bigger title, taller media)
 *  - horizontal: image beside content (collapses to column on mobile)
 *  - compact:    text-only list row (no image)
 *  - line:       borderless list row — small thumbnail + 2-line headline +
 *                meta, separated by a thin bottom divider (no box chrome)
 *
 * Any variant with an image falls back to a branded placeholder when the
 * story has no image or the image fails to load, so cards never render a
 * blank or broken-image slot.
 */
@Component({
  selector: 'np-news-card',
  standalone: true,
  imports: [RouterLink, CategoryBadgeComponent, BylineComponent],
  template: `
    <article class="np-news-card" [attr.data-variant]="variant()">
      @if (variant() !== 'compact') {
        <a class="np-news-card__media" [routerLink]="href()" tabindex="-1" aria-hidden="true">
          <img [src]="resolvedImage()" [alt]="imageAlt()" loading="lazy" (error)="onImageError()">
        </a>
      }
      <div class="np-news-card__body">
        @if (categoryLabel()) {
          <np-category-badge [label]="categoryLabel()" [category]="categoryKey()" [link]="categoryLink()" />
        }
        <h3 class="np-news-card__title">
          <a [routerLink]="href()">{{ title() }}</a>
        </h3>
        @if (excerpt() && variant() !== 'compact' && variant() !== 'line') {
          <p class="np-news-card__excerpt">{{ excerpt() }}</p>
        }
        <np-byline [author]="author()" [authorLink]="authorLink()" [date]="date()" [readTime]="readTime()" />
      </div>
    </article>
  `,
  styles: [`
    /* The host is the grid/flex item. Make it fill the stretched cell so
       the card inside can grow to the row height -- otherwise a shorter
       headline leaves a shorter card and the row looks ragged. */
    :host {
      display: block;
      height: 100%;
    }

    .np-news-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--np-bg-elevated);
      border: 1px solid var(--np-border);
      border-radius: var(--np-radius-lg);
      overflow: hidden;
      transition: box-shadow 180ms ease, transform 180ms ease, border-color 180ms ease;
    }

    .np-news-card:hover {
      box-shadow: var(--np-shadow-md);
      border-color: var(--np-border-strong);
      transform: translateY(-2px);
    }

    .np-news-card__media {
      display: block;
      flex: 0 0 auto;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: var(--np-bg-subtle);
    }

    .np-news-card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 240ms ease;
    }

    /* Subtle zoom alongside the card's existing shadow + lift on hover. */
    .np-news-card:hover .np-news-card__media img { transform: scale(1.04); }

    @media (prefers-reduced-motion: reduce) {
      .np-news-card__media img { transition: none; }
      .np-news-card:hover .np-news-card__media img { transform: none; }
    }

    /* Body grows to fill the remaining card height so every card in a row
       ends at the same bottom edge regardless of title length. */
    .np-news-card__body {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      flex: 1 1 auto;
      min-height: 0;
      gap: var(--np-space-2);
      padding: var(--np-space-4);
    }

    .np-news-card__title {
      margin: 0;
      font-family: var(--np-font-heading);
      font-size: var(--np-size-h3);
      font-weight: var(--np-weight-semibold);
      line-height: var(--np-leading-snug);
      /* Clamp long headlines so a runaway title cannot blow out the row. */
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .np-news-card__title a {
      color: var(--np-text-primary);
      text-decoration: none;
    }

    .np-news-card__title a:hover { color: var(--np-brand); }

    .np-news-card__excerpt {
      margin: 0;
      font-family: var(--np-font-body);
      font-size: var(--np-size-body);
      line-height: var(--np-leading-normal);
      color: var(--np-text-secondary);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Byline sits just under the content, not pushed to the bottom of a
       stretched card -- a mid-card gap looks broken when there is no
       excerpt. Equal row heights still come from the grid stretch; any
       slack now falls at the card's bottom edge instead. */
    .np-news-card__body > np-byline { margin-top: var(--np-space-2); }

    /* -------- featured -------- */
    .np-news-card[data-variant="featured"] .np-news-card__media { aspect-ratio: 21 / 9; }
    .np-news-card[data-variant="featured"] .np-news-card__body { padding: var(--np-space-5); gap: var(--np-space-3); }
    .np-news-card[data-variant="featured"] .np-news-card__title { font-size: var(--np-size-h2); font-weight: var(--np-weight-bold); }
    .np-news-card[data-variant="featured"] .np-news-card__excerpt { font-size: var(--np-size-body-lg); }

    /* -------- horizontal -------- */
    .np-news-card[data-variant="horizontal"] { flex-direction: row; }
    .np-news-card[data-variant="horizontal"] .np-news-card__media {
      flex: 0 0 42%;
      align-self: stretch;
      /* Let the media fill the card height instead of a fixed ratio so
         paired cards with different title lengths still line up. */
      aspect-ratio: auto;
      min-height: 100%;
    }
    .np-news-card[data-variant="horizontal"] .np-news-card__body { flex: 1 1 auto; justify-content: center; }
    .np-news-card[data-variant="horizontal"] .np-news-card__body > np-byline { margin-top: var(--np-space-2); }

    @media (max-width: 640px) {
      .np-news-card[data-variant="horizontal"] { flex-direction: column; }
      .np-news-card[data-variant="horizontal"] .np-news-card__media {
        flex-basis: auto;
        aspect-ratio: 16 / 9;
        min-height: 0;
      }
      .np-news-card[data-variant="horizontal"] .np-news-card__body { justify-content: flex-start; }
    }

    /* -------- compact (no image) -------- */
    .np-news-card[data-variant="compact"] { background: transparent; border: 0; border-radius: 0; }
    .np-news-card[data-variant="compact"]:hover { box-shadow: none; transform: none; }
    .np-news-card[data-variant="compact"] .np-news-card__body { padding: var(--np-space-3) 0; gap: var(--np-space-1); }
    .np-news-card[data-variant="compact"] .np-news-card__title {
      font-size: var(--np-size-body-lg);
      -webkit-line-clamp: 2;
    }
    .np-news-card[data-variant="compact"] .np-news-card__body > np-byline { margin-top: var(--np-space-1); }

    /* -------- line (borderless list row) -------- */
    .np-news-card[data-variant="line"] {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--np-space-3);
      background: transparent;
      border: 0;
      border-bottom: 1px solid var(--np-border);
      border-radius: 0;
      padding: var(--np-space-3) 0;
    }
    .np-news-card[data-variant="line"]:hover {
      box-shadow: none;
      transform: none;
      border-color: var(--np-border);
    }
    .np-news-card[data-variant="line"] .np-news-card__media {
      flex: 0 0 auto;
      width: 72px;
      height: 72px;
      aspect-ratio: 1 / 1;
      border-radius: var(--np-radius-sm);
    }
    .np-news-card[data-variant="line"]:hover .np-news-card__media img { transform: none; }
    .np-news-card[data-variant="line"] .np-news-card__body {
      padding: 0;
      gap: var(--np-space-1);
      justify-content: flex-start;
    }
    .np-news-card[data-variant="line"] .np-news-card__title {
      font-size: var(--np-size-body);
      font-weight: var(--np-weight-semibold);
      /* Wide list rows: allow up to 4 lines so even a very long headline
         shows nearly in full instead of being cut short. Normal headlines
         (1-2 lines) are unaffected. */
      -webkit-line-clamp: 4;
    }
    .np-news-card[data-variant="line"] .np-news-card__body > np-byline {
      margin-top: 2px;
      font-size: var(--np-size-caption);
    }

    /* A larger line row: taller thumbnail, bigger headline — used as the
       lead of a line-only section where no boxed hero is wanted. */
    .np-news-card[data-variant="line"].np-news-card--lg .np-news-card__media,
    :host-context(.np-line-lead) .np-news-card[data-variant="line"] .np-news-card__media {
      width: 104px;
      height: 104px;
    }
    :host-context(.np-line-lead) .np-news-card[data-variant="line"] .np-news-card__title {
      font-size: var(--np-size-body-lg);
    }
  `]
})
export class NewsCardComponent {
  readonly title = input.required<string>();
  readonly href = input<string | unknown[]>('');
  readonly imageUrl = input<string>('');
  readonly imageAlt = input<string>('');
  readonly categoryLabel = input<string>('');
  readonly categoryKey = input<NpCategoryKey | ''>('');
  readonly categoryLink = input<string | unknown[] | null>(null);
  readonly author = input<string>('কিশোরগঞ্জ সময়');
  readonly authorLink = input<string | unknown[] | null>(null);
  readonly date = input<string>('');
  readonly readTime = input<number | null>(null);
  readonly excerpt = input<string>('');
  readonly variant = input<NpNewsCardVariant>('default');

  /** Flips to the placeholder once a real image 404s / fails to decode. */
  private readonly imageFailed = signal(false);

  protected readonly resolvedImage = computed(() =>
    this.imageFailed() || !this.imageUrl() ? NP_PLACEHOLDER_IMAGE : this.imageUrl()
  );

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
