import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type NpCategoryKey =
  | 'national'
  | 'politics'
  | 'international'
  | 'sports'
  | 'entertainment'
  | 'economy'
  | 'technology'
  | 'opinion';

/**
 * Category label pill. Colour comes from the --np-cat-* token palette,
 * picked by the `category` key via a data attribute. Renders as a router
 * link when `link` is provided, otherwise a plain span.
 */
@Component({
  selector: 'np-category-badge',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (link()) {
      <a class="np-category-badge" [attr.data-category]="category()" [routerLink]="link()">{{ label() }}</a>
    } @else {
      <span class="np-category-badge" [attr.data-category]="category()">{{ label() }}</span>
    }
  `,
  styles: [`
    .np-category-badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: var(--np-radius-pill);
      font-family: var(--np-font-ui);
      font-size: 0.75rem;
      font-weight: var(--np-weight-bold);
      line-height: 1.4;
      letter-spacing: 0.01em;
      text-decoration: none;
      white-space: nowrap;
      /* Neutral fallback when no/unknown category key */
      background: var(--np-bg-subtle);
      color: var(--np-text-secondary);
      transition: filter 160ms ease;
    }

    a.np-category-badge:hover { filter: brightness(0.96); }

    .np-category-badge[data-category="national"]      { background: var(--np-cat-national-bg);      color: var(--np-cat-national-text); }
    .np-category-badge[data-category="politics"]      { background: var(--np-cat-politics-bg);      color: var(--np-cat-politics-text); }
    .np-category-badge[data-category="international"] { background: var(--np-cat-international-bg); color: var(--np-cat-international-text); }
    .np-category-badge[data-category="sports"]        { background: var(--np-cat-sports-bg);        color: var(--np-cat-sports-text); }
    .np-category-badge[data-category="entertainment"] { background: var(--np-cat-entertainment-bg); color: var(--np-cat-entertainment-text); }
    .np-category-badge[data-category="economy"]       { background: var(--np-cat-economy-bg);       color: var(--np-cat-economy-text); }
    .np-category-badge[data-category="technology"]    { background: var(--np-cat-technology-bg);    color: var(--np-cat-technology-text); }
    .np-category-badge[data-category="opinion"]       { background: var(--np-cat-opinion-bg);       color: var(--np-cat-opinion-text); }
  `]
})
export class CategoryBadgeComponent {
  readonly label = input.required<string>();
  readonly category = input<NpCategoryKey | ''>('');
  readonly link = input<string | unknown[] | null>(null);
}
