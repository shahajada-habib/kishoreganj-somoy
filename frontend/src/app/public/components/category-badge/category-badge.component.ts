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
    /* BBC-style: a plain uppercase text label, no coloured pill/box. Keeps
       a subtle brand-ish accent via text colour only. */
    .np-category-badge {
      display: inline-flex;
      align-items: center;
      padding: 0;
      font-family: var(--np-font-ui);
      font-size: 0.72rem;
      font-weight: var(--np-weight-bold);
      line-height: 1.4;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      text-decoration: none;
      white-space: nowrap;
      color: var(--np-text-secondary);
      transition: color 160ms ease;
    }

    a.np-category-badge:hover { color: var(--np-brand); }
  `]
})
export class CategoryBadgeComponent {
  readonly label = input.required<string>();
  readonly category = input<NpCategoryKey | ''>('');
  readonly link = input<string | unknown[] | null>(null);
}
