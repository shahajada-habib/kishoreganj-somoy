import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdminTranslationService, TranslationKey } from '../../i18n/admin-translation.service';
import {
  AdPaymentStatus,
  AdPlacement,
  AdPublishStatus,
  ActivityActionType,
  NotificationType,
  MediaOperationsService
} from '../../services/media-operations.service';

@Component({
  selector: 'app-media-operations-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './media-operations-dashboard.component.html',
  styleUrl: './media-operations-dashboard.component.css'
})
export class MediaOperationsDashboardComponent {
  private readonly operations = inject(MediaOperationsService);
  protected readonly adClients = this.operations.adClients;
  protected readonly adBookings = this.operations.adBookings;
  protected readonly approvalQueue = this.operations.approvalQueue;
  protected readonly notifications = this.operations.notifications;
  protected readonly reminders = this.operations.reminders;
  protected readonly activityLog = this.operations.activityLog;
  protected readonly loading = this.operations.loading;
  protected readonly error = this.operations.error;

  protected readonly activeAdClientCount = computed(() => this.adClients().filter((item) => item.status === 'ACTIVE').length);
  protected readonly runningAdBookingCount = computed(() =>
    this.adBookings().filter((item) => ['SCHEDULED', 'RUNNING'].includes(item.publishStatus)).length
  );
  protected readonly unpaidAdBookingCount = computed(() =>
    this.adBookings().filter((item) => item.paymentStatus !== 'PAID' && item.publishStatus !== 'CANCELLED').length
  );
  protected readonly approvalQueueCount = computed(() => this.approvalQueue().length);
  protected readonly unreadNotificationCount = computed(() => this.notifications().filter((item) => item.readStatus === 'UNREAD').length);
  protected readonly urgentReminderCount = computed(() => this.reminders().filter((item) => ['URGENT', 'HIGH'].includes(item.severity)).length);
  protected readonly recentAdBookings = computed(() => this.adBookings().slice(0, 4));
  protected readonly recentNotifications = computed(() => this.notifications().slice(0, 4));
  protected readonly recentReminders = computed(() => this.reminders().slice(0, 4));
  protected readonly recentActivity = computed(() => this.activityLog().slice(0, 5));
  protected readonly advertisingOverviewMax = computed(() =>
    Math.max(this.activeAdClientCount(), this.runningAdBookingCount(), this.unpaidAdBookingCount(), 1)
  );
  protected readonly workflowOverviewMax = computed(() =>
    Math.max(this.approvalQueueCount(), this.urgentReminderCount(), this.unreadNotificationCount(), this.recentActivity().length, 1)
  );

  constructor(protected readonly i18n: AdminTranslationService) {}

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected adClientName(id: number): string {
    return this.operations.adClientName(id);
  }

  protected placementLabel(placement: AdPlacement): string {
    const key = `adPlacement${this.toTitleCase(placement)}` as TranslationKey;
    return this.t(key);
  }

  protected adPaymentStatusLabel(status: AdPaymentStatus): string {
    const key = `adPayment${this.toTitleCase(status)}` as TranslationKey;
    return this.t(key);
  }

  protected adPublishStatusLabel(status: AdPublishStatus): string {
    const key = `adPublish${this.toTitleCase(status)}` as TranslationKey;
    return this.t(key);
  }

  protected adPaymentStatusClass(status: AdPaymentStatus): string {
    return `ad-payment-${status.toLowerCase()}`;
  }

  protected adPublishStatusClass(status: AdPublishStatus): string {
    return `ad-publish-${status.toLowerCase()}`;
  }

  protected notificationTypeLabel(type: NotificationType): string {
    const key = `notificationType${this.toTitleCase(type)}` as TranslationKey;
    return this.t(key);
  }

  protected formatReminderDate(value: string | null): string {
    return this.formatDate(value || '', false);
  }

  protected activityActionLabel(action: ActivityActionType): string {
    const key = `operationsAction${this.toTitleCase(action)}` as TranslationKey;
    return this.t(key);
  }

  protected activityActionClass(action: ActivityActionType): string {
    return `activity-${action.toLowerCase().replaceAll('_', '-')}`;
  }

  protected activityLoadError(): string {
    return this.operations.errorFor('activityLog');
  }

  protected formatActivityTime(value: string): string {
    return this.formatDate(value, true);
  }

  protected formatDateOnly(value: string): string {
    return this.formatDate(value, false);
  }

  protected todayLabel(): string {
    return new Intl.DateTimeFormat(this.i18n.language() === 'bn' ? 'bn-BD' : 'en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  }

  protected barWidth(value: number, max: number): string {
    if (!value || !max) {
      return '0%';
    }

    return `${Math.max(4, Math.min(100, Math.round((value / max) * 100)))}%`;
  }

  private formatDate(value: string, includeTime: boolean): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value || '-';
    }

    if (this.i18n.language() === 'bn') {
      const datePart = new Intl.DateTimeFormat('bn-BD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
      const timePart = new Intl.DateTimeFormat('bn-BD', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(date);

      return includeTime ? `${datePart}, ${timePart}` : datePart;
    }

    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(includeTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {})
    }).format(date);
  }

  private toTitleCase(value: string): string {
    return value
      .toLowerCase()
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }
}
