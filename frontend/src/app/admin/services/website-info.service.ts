import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

import { environment } from '../../../environments/environment';

const PUBLIC_URL = `${environment.apiBaseUrl}/api/public/site-settings`;
const ADMIN_URL = `${environment.apiBaseUrl}/api/site-settings`;

export interface WebsiteInfo {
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

const EMPTY_INFO: WebsiteInfo = {
  siteName: '',
  tagline: '',
  logoUrl: '',
  phone: '',
  email: '',
  address: '',
  facebookUrl: '',
  youtubeUrl: '',
  twitterUrl: '',
  instagramUrl: ''
};

/**
 * Admin-side settings service for the Website Info CMS page. Reads from
 * the same public endpoint np-site-header/np-site-footer use (nothing
 * here is sensitive), writes through the admin-only PUT.
 */
@Injectable({ providedIn: 'root' })
export class WebsiteInfoService {
  private readonly http = inject(HttpClient);

  private readonly infoSignal = signal<WebsiteInfo>(EMPTY_INFO);
  private readonly loadingSignal = signal(true);
  private readonly savingSignal = signal(false);

  readonly info = this.infoSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly saving = this.savingSignal.asReadonly();

  load(): Promise<WebsiteInfo> {
    this.loadingSignal.set(true);
    return new Promise((resolve) => {
      this.http.get<Partial<WebsiteInfo>>(PUBLIC_URL).subscribe({
        next: (response) => {
          const merged = { ...EMPTY_INFO, ...response };
          this.infoSignal.set(merged);
          this.loadingSignal.set(false);
          resolve(merged);
        },
        error: () => {
          this.loadingSignal.set(false);
          resolve(this.infoSignal());
        }
      });
    });
  }

  save(update: WebsiteInfo): Promise<boolean> {
    this.savingSignal.set(true);
    return new Promise((resolve) => {
      this.http.put<WebsiteInfo>(ADMIN_URL, update).subscribe({
        next: (response) => {
          this.infoSignal.set({ ...EMPTY_INFO, ...response });
          this.savingSignal.set(false);
          resolve(true);
        },
        error: () => {
          this.savingSignal.set(false);
          resolve(false);
        }
      });
    });
  }
}
