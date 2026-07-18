import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Category slugs that carry a colour in the family palette (np-colors.css). */
export type NpCategoryKey =
  | 'national'
  | 'politics'
  | 'international'
  | 'capital'
  | 'sports'
  | 'campus-politics'
  | 'entertainment'
  | 'literature'
  | 'economy'
  | 'job-news'
  | 'agriculture-environment'
  | 'religion'
  | 'technology'
  | 'education'
  | 'law-court'
  | 'crimes'
  | 'opinion'
  | 'interview'
  | 'feature'
  | 'tips-tutorial';

/**
 * Category label pill. Colour comes from the family palette via the
 * [data-category] mapping in np-colors.css (--np-badge-bg/-text). Renders
 * as a router link when `link` is provided, otherwise a plain span.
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
      /* Family colour comes from the [data-category] mapping in
         np-colors.css; the fallbacks cover an unknown/blank category. */
      background: var(--np-badge-bg, var(--np-bg-subtle));
      color: var(--np-badge-text, var(--np-text-secondary));
      transition: filter 160ms ease;
    }

    a.np-category-badge:hover { filter: brightness(0.96); }
  `]
})
export class CategoryBadgeComponent {
  readonly label = input.required<string>();
  readonly category = input<NpCategoryKey | ''>('');
  readonly link = input<string | unknown[] | null>(null);
}
