import { Component, inject } from '@angular/core';

import { ThemeService } from '../../services/theme.service';

/**
 * Standalone dark/light toggle button for the new public UI.
 * Not wired into the existing header — it is a self-contained component
 * consumed by new pages (and the style guide) only.
 */
@Component({
  selector: 'np-theme-toggle',
  standalone: true,
  template: `
    <button
      type="button"
      class="np-theme-toggle"
      [attr.aria-pressed]="theme() === 'dark'"
      [attr.aria-label]="theme() === 'dark' ? 'লাইট মোডে যান' : 'ডার্ক মোডে যান'"
      [title]="theme() === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড'"
      (click)="toggle()">
      <span class="np-theme-toggle__icon" aria-hidden="true">{{ theme() === 'dark' ? '☀' : '☾' }}</span>
      <span class="np-theme-toggle__label">{{ theme() === 'dark' ? 'লাইট' : 'ডার্ক' }}</span>
    </button>
  `,
  styles: [`
    .np-theme-toggle {
      display: inline-flex;
      align-items: center;
      gap: var(--np-space-2);
      min-height: 44px;
      padding: 10px 14px;
      border: 1px solid var(--np-border-strong);
      border-radius: var(--np-radius-pill);
      background: var(--np-bg-elevated);
      color: var(--np-text-primary);
      font-family: var(--np-font-ui);
      font-size: 0.875rem;
      font-weight: var(--np-weight-semibold);
      cursor: pointer;
      transition: background 160ms ease, border-color 160ms ease, transform 160ms ease;
    }

    .np-theme-toggle:hover {
      border-color: var(--np-brand);
      transform: translateY(-1px);
    }

    .np-theme-toggle:focus-visible {
      outline: 2px solid var(--np-focus);
      outline-offset: 2px;
    }

    .np-theme-toggle__icon {
      font-size: 1.05rem;
      line-height: 1;
      color: var(--np-accent-dark);
    }

    :root[data-theme="dark"] .np-theme-toggle__icon {
      color: var(--np-accent);
    }
  `]
})
export class ThemeToggleComponent {
  private readonly themeService = inject(ThemeService);
  protected readonly theme = this.themeService.theme;

  protected toggle(): void {
    this.themeService.toggle();
  }
}
