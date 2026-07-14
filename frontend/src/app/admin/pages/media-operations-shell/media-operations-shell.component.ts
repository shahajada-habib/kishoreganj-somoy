import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { AdminTranslationService, TranslationKey } from '../../i18n/admin-translation.service';

type OperationsNavItem = {
  label: TranslationKey;
  link: string;
  exact?: boolean;
};

type OperationsNavGroup = {
  title: TranslationKey;
  icon: string;
  items: OperationsNavItem[];
};

@Component({
  selector: 'app-media-operations-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './media-operations-shell.component.html',
  styleUrl: './media-operations-shell.component.css'
})
export class MediaOperationsShellComponent {
  private readonly router = inject(Router);
  protected readonly i18n = inject(AdminTranslationService);

  protected readonly navGroups: OperationsNavGroup[] = [
    {
      title: 'overview',
      icon: '◈',
      items: [
        { label: 'mediaOperationsDashboard', link: '/admin/media-operations', exact: true },
        { label: 'reports', link: '/admin/media-operations/reports' }
      ]
    },
    {
      title: 'advertisingRevenue',
      icon: '◆',
      items: [
        { label: 'advertisementClients', link: '/admin/media-operations/ad-clients' },
        { label: 'adBookingsCampaigns', link: '/admin/media-operations/ad-bookings' }
      ]
    },
    {
      title: 'workflow',
      icon: '◈',
      items: [
        { label: 'approvalQueue', link: '/admin/media-operations/approvals' },
        { label: 'notificationCenter', link: '/admin/media-operations/notifications' },
        { label: 'reminders', link: '/admin/media-operations/reminders' }
      ]
    }
  ];

  private readonly currentUrl = toSignal(
    this.router.events.pipe(map(() => this.router.url)),
    { initialValue: this.router.url }
  );

  protected readonly activeGroupTitle = computed(() => {
    const url = this.currentUrl();
    for (const group of this.navGroups) {
      for (const item of group.items) {
        if (item.exact ? url === item.link : url.startsWith(item.link)) {
          return group.title;
        }
      }
    }
    return this.navGroups[0].title;
  });

  protected readonly activeGroupItems = computed(() => {
    const title = this.activeGroupTitle();
    return this.navGroups.find(g => g.title === title)?.items ?? this.navGroups[0].items;
  });

  protected setGroup(title: TranslationKey): void {
    const group = this.navGroups.find(g => g.title === title);
    if (group?.items[0]) {
      void this.router.navigateByUrl(group.items[0].link);
    }
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
