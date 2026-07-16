import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface NpTickerItem {
  label: string;
  link?: string | unknown[];
}

/**
 * Breaking-news ticker: a fixed "ব্রেকিং" label plus a horizontally
 * scrolling list of headlines. The track is duplicated for a seamless
 * loop; animation pauses on hover and is disabled under
 * prefers-reduced-motion.
 */
@Component({
  selector: 'np-breaking-news-ticker',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="np-ticker" role="region" aria-label="ব্রেকিং নিউজ">
      <span class="np-ticker__label">ব্রেকিং</span>
      <div class="np-ticker__viewport">
        <div class="np-ticker__track">
          @for (item of items(); track $index) {
            @if (item.link) {
              <a class="np-ticker__item" [routerLink]="item.link">{{ item.label }}</a>
            } @else {
              <span class="np-ticker__item">{{ item.label }}</span>
            }
            <span class="np-ticker__dot" aria-hidden="true">◆</span>
          }
          <!-- Duplicate run for a seamless loop -->
          @for (item of items(); track 'dup-' + $index) {
            <span class="np-ticker__item" aria-hidden="true">{{ item.label }}</span>
            <span class="np-ticker__dot" aria-hidden="true">◆</span>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .np-ticker {
      display: flex;
      align-items: stretch;
      border: 1px solid var(--np-border);
      border-radius: var(--np-radius-md);
      background: var(--np-bg-elevated);
      overflow: hidden;
    }

    .np-ticker__label {
      display: flex;
      align-items: center;
      flex: 0 0 auto;
      padding: 0 var(--np-space-3);
      background: var(--np-brand);
      color: var(--np-brand-contrast);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-bold);
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .np-ticker__viewport {
      position: relative;
      flex: 1 1 auto;
      overflow: hidden;
    }

    .np-ticker__track {
      display: inline-flex;
      align-items: center;
      gap: var(--np-space-3);
      padding-block: 10px;
      white-space: nowrap;
      will-change: transform;
      animation: np-ticker-scroll 32s linear infinite;
    }

    .np-ticker__viewport:hover .np-ticker__track { animation-play-state: paused; }

    .np-ticker__item {
      font-family: var(--np-font-body);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-medium);
      color: var(--np-text-primary);
      text-decoration: none;
    }

    a.np-ticker__item:hover { color: var(--np-brand); text-decoration: underline; }

    .np-ticker__dot { color: var(--np-accent-dark); font-size: 0.6rem; }

    @keyframes np-ticker-scroll {
      from { transform: translateX(0); }
      to   { transform: translateX(-50%); }
    }

    @media (prefers-reduced-motion: reduce) {
      .np-ticker__track { animation: none; }
      .np-ticker__viewport { overflow-x: auto; }
    }
  `]
})
export class BreakingNewsTickerComponent {
  readonly items = input<NpTickerItem[]>([]);
}
