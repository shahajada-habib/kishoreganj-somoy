import { Injectable, signal } from '@angular/core';

export type NpTheme = 'light' | 'dark';

const NP_THEME_STORAGE_KEY = 'np-theme';

/**
 * Public-site light/dark theme controller.
 *
 * SSR-safe: mirrors the AuthService guard pattern (`typeof localStorage
 * === 'undefined'`) so it never touches browser globals during server
 * rendering. Applies the choice as `data-theme` on the document root,
 * which only flips the design-system `--np-*` tokens — existing admin /
 * CMS styles (which use `--color-*`) are unaffected.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeSignal = signal<NpTheme>('light');
  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    this.initFromStorage();
  }

  private initFromStorage(): void {
    if (typeof localStorage === 'undefined') {
      return; // Server render: keep the 'light' default.
    }

    let initial: NpTheme = 'light';
    try {
      const stored = localStorage.getItem(NP_THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        initial = stored;
      } else if (typeof window !== 'undefined'
          && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        initial = 'dark';
      }
    } catch {
      initial = 'light';
    }

    this.setTheme(initial, false);
  }

  toggle(): void {
    this.setTheme(this.themeSignal() === 'dark' ? 'light' : 'dark', true);
  }

  setTheme(theme: NpTheme, persist: boolean): void {
    this.themeSignal.set(theme);

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }

    if (persist && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(NP_THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage failures (private mode / quota).
      }
    }
  }
}
