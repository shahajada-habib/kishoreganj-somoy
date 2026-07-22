import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

import { environment } from '../../../environments/environment';

const SETTINGS_URL = `${environment.apiBaseUrl}/api/public/site-settings`;

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  phone: string;
  email: string;
  address: string;
  facebookUrl: string;
  youtubeUrl: string;
  twitterUrl: string;
  instagramUrl: string;
}

/** Shown until the real settings load, and if the request ever fails --
 * matches what used to be hard-coded in the header/footer, so a slow or
 * failed fetch never leaves the chrome looking broken. */
const FALLBACK_SETTINGS: SiteSettings = {
  siteName: 'কিশোরগঞ্জ সময়',
  tagline: 'সবার আগে সত্য খবর',
  logoUrl: '/assets/brand/logo.svg',
  phone: '',
  email: '',
  address: '',
  facebookUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  instagramUrl: ''
};

/**
 * Site-wide identity/contact/social settings, editable from the admin CMS
 * (Website Info page) instead of being hard-coded in np-site-header /
 * np-site-footer. Read-only on the public side; the admin form talks to
 * the same GET plus an authenticated PUT directly.
 */
@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly http = inject(HttpClient);

  private readonly settingsSignal = signal<SiteSettings>(FALLBACK_SETTINGS);
  readonly settings = this.settingsSignal.asReadonly();

  private loaded = false;

  load(): void {
    if (this.loaded) {
      return;
    }
    this.loaded = true;

    this.http.get<Partial<SiteSettings>>(SETTINGS_URL).subscribe({
      next: (response) => this.settingsSignal.set({ ...FALLBACK_SETTINGS, ...response }),
      error: () => this.settingsSignal.set(FALLBACK_SETTINGS)
    });
  }
}
