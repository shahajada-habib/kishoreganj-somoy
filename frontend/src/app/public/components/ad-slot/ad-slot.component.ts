import { Component, input } from '@angular/core';

export type NpAdSlotVariant = 'leaderboard' | 'in-feed' | 'rectangle';

/**
 * Advertising placeholder. Reserves the standard slot size so the page
 * does not reflow once real creatives are wired to the ad-booking system;
 * for now it renders an empty labelled box.
 *
 * `slotId` names the position (e.g. home-top) for the future booking
 * lookup and is exposed as a data attribute for debugging.
 */
@Component({
  selector: 'np-ad-slot',
  standalone: true,
  template: `
    <aside class="np-ad" [attr.data-variant]="variant()" [attr.data-slot-id]="slotId()" aria-label="বিজ্ঞাপন">
      <span class="np-ad__label">বিজ্ঞাপন</span>
    </aside>
  `,
  styles: [`
    .np-ad {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      border: 1px dashed var(--np-border-strong);
      border-radius: var(--np-radius-md);
      background: var(--np-bg-subtle);
    }

    .np-ad__label {
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      font-weight: var(--np-weight-semibold);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--np-text-muted);
    }

    /* 728x90 leaderboard */
    .np-ad[data-variant="leaderboard"] { aspect-ratio: 728 / 90; max-height: 90px; }

    /* full-width in-feed banner */
    .np-ad[data-variant="in-feed"] { aspect-ratio: 970 / 120; max-height: 120px; }

    /* 300x250 sidebar rectangle */
    .np-ad[data-variant="rectangle"] { aspect-ratio: 300 / 250; max-width: 300px; margin-inline: auto; }

    @media (max-width: 640px) {
      .np-ad[data-variant="leaderboard"],
      .np-ad[data-variant="in-feed"] { aspect-ratio: 320 / 100; max-height: 100px; }
    }
  `]
})
export class AdSlotComponent {
  readonly variant = input<NpAdSlotVariant>('leaderboard');
  readonly slotId = input<string>('');
}
