import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Section heading with a brand accent bar, optional eyebrow kicker, and
 * an optional "see all" link. Used to open homepage / category sections.
 */
@Component({
  selector: 'np-section-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="np-section-header">
      <div class="np-section-header__titles">
        @if (eyebrow()) {
          <span class="np-section-header__eyebrow">{{ eyebrow() }}</span>
        }
        <h2 class="np-section-header__title">{{ title() }}</h2>
      </div>
      @if (seeAllLabel() && seeAllLink()) {
        <a class="np-section-header__link" [routerLink]="seeAllLink()">{{ seeAllLabel() }} →</a>
      }
    </div>
  `,
  styles: [`
    .np-section-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--np-space-3);
      padding-bottom: var(--np-space-2);
      border-bottom: 2px solid var(--np-border);
    }

    .np-section-header__titles {
      display: flex;
      flex-direction: column;
      gap: var(--np-space-1);
      min-width: 0;
    }

    .np-section-header__eyebrow {
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-bold);
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--np-accent-dark);
    }

    .np-section-header__title {
      position: relative;
      margin: 0;
      padding-left: var(--np-space-3);
      font-family: var(--np-font-heading);
      font-size: var(--np-size-h2);
      font-weight: var(--np-weight-bold);
      line-height: var(--np-leading-snug);
      color: var(--np-text-primary);
    }

    /* Accent bar: picks up the category family colour from an ancestor's
       [data-category] (--np-badge-accent), falling back to the brand. */
    .np-section-header__title::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0.15em;
      bottom: 0.15em;
      width: 4px;
      border-radius: var(--np-radius-pill);
      background: var(--np-badge-accent, var(--np-brand));
    }

    .np-section-header__link {
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
      min-height: 44px;
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-semibold);
      color: var(--np-link);
      text-decoration: none;
      white-space: nowrap;
    }

    .np-section-header__link:hover { color: var(--np-link-hover); text-decoration: underline; }
  `]
})
export class SectionHeaderComponent {
  readonly title = input.required<string>();
  readonly eyebrow = input<string>('');
  readonly seeAllLabel = input<string>('');
  readonly seeAllLink = input<string | unknown[] | null>(null);
}
