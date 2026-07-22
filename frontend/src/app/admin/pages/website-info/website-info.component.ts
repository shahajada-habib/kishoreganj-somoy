import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AdminTranslationService, TranslationKey } from '../../i18n/admin-translation.service';
import { ToastService } from '../../services/toast.service';
import { WebsiteInfo, WebsiteInfoService } from '../../services/website-info.service';

const EMPTY_FORM: WebsiteInfo = {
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
 * CMS settings page for the site's name, tagline, logo, contact info and
 * social links -- the values np-site-header / np-site-footer render on
 * the public site instead of hard-coded strings.
 */
@Component({
  selector: 'app-website-info',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './website-info.component.html'
})
export class WebsiteInfoComponent {
  private readonly service = inject(WebsiteInfoService);
  private readonly toast = inject(ToastService);
  protected readonly i18n = inject(AdminTranslationService);

  protected readonly loading = this.service.loading;
  protected readonly saving = this.service.saving;

  /** Local editable copy; replaced wholesale after load()/save() so typing
   * doesn't fight the service signal on every keystroke. */
  protected form: WebsiteInfo = { ...EMPTY_FORM };

  constructor() {
    void this.service.load().then((info) => {
      this.form = { ...info };
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected async save(): Promise<void> {
    const trimmed: WebsiteInfo = {
      siteName: this.form.siteName.trim(),
      tagline: this.form.tagline.trim(),
      logoUrl: this.form.logoUrl.trim(),
      phone: this.form.phone.trim(),
      email: this.form.email.trim(),
      address: this.form.address.trim(),
      facebookUrl: this.form.facebookUrl.trim(),
      youtubeUrl: this.form.youtubeUrl.trim(),
      twitterUrl: this.form.twitterUrl.trim(),
      instagramUrl: this.form.instagramUrl.trim()
    };

    const ok = await this.service.save(trimmed);
    if (ok) {
      this.form = { ...this.service.info() };
      this.toast.success(this.t('updatedSuccessfully'));
    } else {
      this.toast.error(this.t('actionFailed'));
    }
  }
}
