import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Article byline: author, publish date, and optional read time.
 * `date` accepts an ISO string (formatted to Bengali) or any pre-formatted
 * display string (shown as-is). Author becomes a link when `authorLink`
 * is provided.
 */
@Component({
  selector: 'np-byline',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="np-byline">
      @if (authorLink()) {
        <a class="np-byline__author" [routerLink]="authorLink()">{{ author() }}</a>
      } @else {
        <span class="np-byline__author">{{ author() }}</span>
      }
      @if (displayDate()) {
        <span class="np-byline__sep" aria-hidden="true">·</span>
        <span class="np-byline__date">{{ displayDate() }}</span>
      }
      @if (readTime()) {
        <span class="np-byline__sep" aria-hidden="true">·</span>
        <span class="np-byline__read">{{ readTime() }} মিনিট পড়া</span>
      }
    </div>
  `,
  styles: [`
    .np-byline {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: var(--np-space-2);
      font-family: var(--np-font-ui);
      font-size: var(--np-size-caption);
      color: var(--np-text-muted);
    }

    .np-byline__author {
      font-weight: var(--np-weight-semibold);
      color: var(--np-text-secondary);
      text-decoration: none;
    }

    a.np-byline__author:hover {
      color: var(--np-link-hover);
      text-decoration: underline;
    }

    .np-byline__sep { color: var(--np-border-strong); }
  `]
})
export class BylineComponent {
  readonly author = input.required<string>();
  readonly date = input<string>('');
  readonly readTime = input<number | null>(null);
  readonly authorLink = input<string | unknown[] | null>(null);

  protected readonly displayDate = computed(() => {
    const raw = this.date();
    if (!raw) {
      return '';
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return raw; // already a display string
    }
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(parsed);
  });
}
