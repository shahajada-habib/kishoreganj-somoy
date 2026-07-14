import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdminTranslationService, TranslationKey } from '../../i18n/admin-translation.service';
import { MediaOperationsService } from '../../services/media-operations.service';

@Component({
  selector: 'app-media-operations-reports',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './media-operations-reports.component.html',
  styleUrl: './media-operations-reports.component.css'
})
export class MediaOperationsReportsComponent {
  private readonly operations = inject(MediaOperationsService);
  protected readonly adClients = this.operations.adClients;
  protected readonly adBookings = this.operations.adBookings;
  protected readonly approvalQueue = this.operations.approvalQueue;
  protected readonly notifications = this.operations.notifications;
  protected readonly reminders = this.operations.reminders;
  protected readonly loading = this.operations.loading;

  protected readonly activeAdClients = computed(() =>
    this.adClients().filter((item) => item.status === 'ACTIVE').length
  );
  protected readonly runningAdBookings = computed(() =>
    this.adBookings().filter((item) => ['SCHEDULED', 'RUNNING'].includes(item.publishStatus)).length
  );
  protected readonly approvalQueueCount = computed(() => this.approvalQueue().length);
  protected readonly unreadNotifications = computed(() =>
    this.notifications().filter((item) => item.readStatus === 'UNREAD').length
  );
  protected readonly urgentReminders = computed(() =>
    this.reminders().filter((item) => ['URGENT', 'HIGH'].includes(item.severity)).length
  );

  constructor(protected readonly i18n: AdminTranslationService) {}

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected sectionError(key: Parameters<MediaOperationsService['errorFor']>[0]): string {
    return this.operations.errorFor(key);
  }
}
