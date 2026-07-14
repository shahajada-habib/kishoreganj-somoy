import { effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, map, Observable, of, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../auth/auth.service';

export type AdClientStatus = 'ACTIVE' | 'INACTIVE';
export type AdPlacement = 'HOME_TOP' | 'HOME_SIDEBAR' | 'ARTICLE_TOP' | 'ARTICLE_MIDDLE' | 'ARTICLE_BOTTOM' | 'CATEGORY_PAGE';
export type AdPaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';
export type AdPublishStatus = 'DRAFT' | 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'CANCELLED';
export type NotificationType = 'INFO' | 'WARNING' | 'SUCCESS' | 'REMINDER' | 'APPROVAL';
export type NotificationReadStatus = 'UNREAD' | 'READ';
export type ReminderSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type ActivityActionType = 'CREATED' | 'UPDATED' | 'ARCHIVED' | 'CANCELLED' | 'STATUS_CHANGED' | 'RETIRED';
export type MediaOperationsEndpointKey = 'adClients' | 'adBookings' | 'approvalQueue' | 'notifications' | 'reminders' | 'activityLog';

export interface MediaOperationsAdClient {
  id: number;
  clientName: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  industry: string;
  status: AdClientStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaOperationsAdBooking {
  id: number;
  adClientId: number;
  title: string;
  placement: AdPlacement;
  startDate: string;
  endDate: string;
  price: number;
  paymentStatus: AdPaymentStatus;
  publishStatus: AdPublishStatus;
  salesOwner: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaOperationsApprovalItem {
  id: string;
  moduleName: string;
  entityId: number;
  title: string;
  status: string;
  priority: string;
  amount: number | null;
  dueDate: string | null;
  createdAt: string;
  actionLabel: string;
}

export interface MediaOperationsNotification {
  id: number;
  title: string;
  message: string;
  notificationType: NotificationType;
  sourceModule: string;
  sourceEntityId: number | null;
  readStatus: NotificationReadStatus;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaOperationsReminder {
  id: string;
  moduleName: string;
  entityId: number;
  title: string;
  reminderType: string;
  dueDate: string | null;
  severity: ReminderSeverity;
  description: string;
}

export interface MediaOperationsActivityLog {
  id: number;
  moduleName: string;
  entityId: number | null;
  actionType: ActivityActionType;
  title: string;
  description: string;
  actorName: string;
  createdAt: string;
}

export type AdClientFormValue = Omit<MediaOperationsAdClient, 'id' | 'createdAt' | 'updatedAt'>;
export type AdBookingFormValue = Omit<MediaOperationsAdBooking, 'id' | 'createdAt' | 'updatedAt'>;
export type NotificationFormValue = Omit<MediaOperationsNotification, 'id' | 'readStatus' | 'createdAt' | 'updatedAt'>;

const OPERATIONS_API_URL = `${environment.apiBaseUrl}/api/admin/operations`;

@Injectable({ providedIn: 'root' })
export class MediaOperationsService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly adClientsSignal = signal<MediaOperationsAdClient[]>([]);
  private readonly adBookingsSignal = signal<MediaOperationsAdBooking[]>([]);
  private readonly approvalQueueSignal = signal<MediaOperationsApprovalItem[]>([]);
  private readonly notificationsSignal = signal<MediaOperationsNotification[]>([]);
  private readonly remindersSignal = signal<MediaOperationsReminder[]>([]);
  private readonly activityLogSignal = signal<MediaOperationsActivityLog[]>([]);
  private readonly loadingSignal = signal(false);
  private readonly errorSignal = signal('');
  private readonly endpointErrorsSignal = signal<Partial<Record<MediaOperationsEndpointKey, string>>>({});

  readonly adClients = this.adClientsSignal.asReadonly();
  readonly adBookings = this.adBookingsSignal.asReadonly();
  readonly approvalQueue = this.approvalQueueSignal.asReadonly();
  readonly notifications = this.notificationsSignal.asReadonly();
  readonly reminders = this.remindersSignal.asReadonly();
  readonly activityLog = this.activityLogSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly endpointErrors = this.endpointErrorsSignal.asReadonly();

  constructor() {
    effect(() => {
      const token = this.auth.token();
      if (token && !this.auth.isTokenExpired(token)) {
        this.loadAll();
      } else {
        this.adClientsSignal.set([]);
        this.adBookingsSignal.set([]);
        this.approvalQueueSignal.set([]);
        this.notificationsSignal.set([]);
        this.remindersSignal.set([]);
        this.activityLogSignal.set([]);
        this.endpointErrorsSignal.set({});
      }
    });
  }

  loadAll(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    this.endpointErrorsSignal.set({});
    const endpointErrors: Partial<Record<MediaOperationsEndpointKey, string>> = {};
    const recover = <T>(key: MediaOperationsEndpointKey) => {
      endpointErrors[key] = 'Unable to load this Media Operations section.';
      return of([] as T[]);
    };

    forkJoin({
      adClients: this.http.get<MediaOperationsAdClient[]>(`${OPERATIONS_API_URL}/ad-clients`).pipe(catchError(() => recover<MediaOperationsAdClient>('adClients'))),
      adBookings: this.http.get<MediaOperationsAdBooking[]>(`${OPERATIONS_API_URL}/ad-bookings`).pipe(catchError(() => recover<MediaOperationsAdBooking>('adBookings'))),
      approvalQueue: this.http.get<MediaOperationsApprovalItem[]>(`${OPERATIONS_API_URL}/approval-queue`).pipe(catchError(() => recover<MediaOperationsApprovalItem>('approvalQueue'))),
      notifications: this.http.get<MediaOperationsNotification[]>(`${OPERATIONS_API_URL}/notifications`).pipe(catchError(() => recover<MediaOperationsNotification>('notifications'))),
      reminders: this.http.get<MediaOperationsReminder[]>(`${OPERATIONS_API_URL}/reminders`).pipe(catchError(() => recover<MediaOperationsReminder>('reminders'))),
      activityLog: this.http.get<MediaOperationsActivityLog[]>(`${OPERATIONS_API_URL}/activity-log`).pipe(catchError(() => recover<MediaOperationsActivityLog>('activityLog')))
    }).pipe(
      map(({ adClients, adBookings, approvalQueue, notifications, reminders, activityLog }) => ({
        adClients: adClients.map((item) => this.normalizeAdClient(item)),
        adBookings: adBookings.map((item) => this.normalizeAdBooking(item)),
        approvalQueue: approvalQueue.map((item) => this.normalizeApprovalItem(item)),
        notifications: notifications.map((item) => this.normalizeNotification(item)),
        reminders: reminders.map((item) => this.normalizeReminder(item)),
        activityLog: activityLog.map((item) => this.normalizeActivityLog(item))
      }))
    ).subscribe({
      next: ({ adClients, adBookings, approvalQueue, notifications, reminders, activityLog }) => {
        this.adClientsSignal.set(adClients);
        this.adBookingsSignal.set(adBookings);
        this.approvalQueueSignal.set(approvalQueue);
        this.notificationsSignal.set(notifications);
        this.remindersSignal.set(reminders);
        this.activityLogSignal.set(activityLog);
        this.endpointErrorsSignal.set(endpointErrors);
        this.errorSignal.set('');
        this.loadingSignal.set(false);
      },
      error: () => {
        this.errorSignal.set('Unable to load Media Operations data.');
        this.loadingSignal.set(false);
      }
    });
  }

  errorFor(key: MediaOperationsEndpointKey): string {
    return this.endpointErrorsSignal()[key] || '';
  }

  createAdClient(value: AdClientFormValue): Observable<MediaOperationsAdClient> {
    this.errorSignal.set('');

    return this.http.post<MediaOperationsAdClient>(`${OPERATIONS_API_URL}/ad-clients`, value).pipe(
      map((created) => this.normalizeAdClient(created)),
      tap((created) => this.adClientsSignal.update((items) => [created, ...items])),
      tap(() => this.refreshActivityLog())
    );
  }

  updateAdClient(id: number, value: AdClientFormValue): Observable<MediaOperationsAdClient> {
    this.errorSignal.set('');

    return this.http.put<MediaOperationsAdClient>(`${OPERATIONS_API_URL}/ad-clients/${id}`, value).pipe(
      map((updated) => this.normalizeAdClient(updated)),
      tap((updated) => this.adClientsSignal.update((items) =>
        items.map((item) => (item.id === id ? updated : item))
      )),
      tap(() => this.refreshActivityLog())
    );
  }

  archiveAdClient(id: number): Observable<MediaOperationsAdClient> {
    this.errorSignal.set('');

    return this.http.delete<MediaOperationsAdClient>(`${OPERATIONS_API_URL}/ad-clients/${id}`).pipe(
      map((updated) => this.normalizeAdClient(updated)),
      tap((updated) => this.adClientsSignal.update((items) =>
        items.map((item) => (item.id === id ? updated : item))
      )),
      tap(() => this.refreshActivityLog())
    );
  }

  createAdBooking(value: AdBookingFormValue): Observable<MediaOperationsAdBooking> {
    this.errorSignal.set('');

    return this.http.post<MediaOperationsAdBooking>(`${OPERATIONS_API_URL}/ad-bookings`, value).pipe(
      map((created) => this.normalizeAdBooking(created)),
      tap((created) => this.adBookingsSignal.update((items) => [created, ...items])),
      tap(() => this.refreshActivityLog())
    );
  }

  updateAdBooking(id: number, value: AdBookingFormValue): Observable<MediaOperationsAdBooking> {
    this.errorSignal.set('');

    return this.http.put<MediaOperationsAdBooking>(`${OPERATIONS_API_URL}/ad-bookings/${id}`, value).pipe(
      map((updated) => this.normalizeAdBooking(updated)),
      tap((updated) => this.adBookingsSignal.update((items) =>
        items.map((item) => (item.id === id ? updated : item))
      )),
      tap(() => this.refreshActivityLog())
    );
  }

  archiveAdBooking(id: number): Observable<MediaOperationsAdBooking> {
    this.errorSignal.set('');

    return this.http.delete<MediaOperationsAdBooking>(`${OPERATIONS_API_URL}/ad-bookings/${id}`).pipe(
      map((updated) => this.normalizeAdBooking(updated)),
      tap((updated) => this.adBookingsSignal.update((items) =>
        items.map((item) => (item.id === id ? updated : item))
      )),
      tap(() => this.refreshActivityLog())
    );
  }

  markAdBookingRunning(id: number): Observable<MediaOperationsAdBooking> {
    return this.adBookingAction(id, 'mark-running');
  }

  markAdBookingCompleted(id: number): Observable<MediaOperationsAdBooking> {
    return this.adBookingAction(id, 'mark-completed');
  }

  markAdBookingPaid(id: number): Observable<MediaOperationsAdBooking> {
    return this.adBookingAction(id, 'mark-paid');
  }

  createNotification(value: NotificationFormValue): Observable<MediaOperationsNotification> {
    this.errorSignal.set('');
    return this.http.post<MediaOperationsNotification>(`${OPERATIONS_API_URL}/notifications`, value).pipe(
      map((created) => this.normalizeNotification(created)),
      tap((created) => this.notificationsSignal.update((items) => [created, ...items])),
      tap(() => this.refreshActivityLog())
    );
  }

  markNotificationRead(id: number): Observable<MediaOperationsNotification> {
    this.errorSignal.set('');
    return this.http.put<MediaOperationsNotification>(`${OPERATIONS_API_URL}/notifications/${id}/read`, {}).pipe(
      map((updated) => this.normalizeNotification(updated)),
      tap((updated) => this.notificationsSignal.update((items) => items.map((item) => (item.id === id ? updated : item)))),
      tap(() => this.refreshActivityLog())
    );
  }

  markAllNotificationsRead(): Observable<MediaOperationsNotification[]> {
    this.errorSignal.set('');
    return this.http.put<MediaOperationsNotification[]>(`${OPERATIONS_API_URL}/notifications/mark-all-read`, {}).pipe(
      map((items) => items.map((item) => this.normalizeNotification(item))),
      tap((items) => this.notificationsSignal.set(items)),
      tap(() => this.refreshActivityLog())
    );
  }

  private adBookingAction(actionId: number, action: string): Observable<MediaOperationsAdBooking> {
    this.errorSignal.set('');
    return this.http.put<MediaOperationsAdBooking>(`${OPERATIONS_API_URL}/ad-bookings/${actionId}/${action}`, {}).pipe(
      map((updated) => this.normalizeAdBooking(updated)),
      tap((updated) => this.adBookingsSignal.update((items) => items.map((item) => (item.id === actionId ? updated : item)))),
      tap(() => this.refreshWorkflowData())
    );
  }

  adClientName(id: number): string {
    return this.adClientsSignal().find((item) => item.id === id)?.clientName || 'Unassigned';
  }

  adBookingTitle(id: number | null): string {
    if (!id) {
      return '-';
    }
    return this.adBookingsSignal().find((item) => item.id === id)?.title || '-';
  }

  private normalizeAdClient(adClient: MediaOperationsAdClient): MediaOperationsAdClient {
    return {
      ...adClient,
      clientName: adClient.clientName || '',
      companyName: adClient.companyName || '',
      contactPerson: adClient.contactPerson || '',
      phone: adClient.phone || '',
      email: adClient.email || '',
      address: adClient.address || '',
      industry: adClient.industry || '',
      status: adClient.status || 'ACTIVE',
      notes: adClient.notes || '',
      createdAt: adClient.createdAt || '',
      updatedAt: adClient.updatedAt || ''
    };
  }

  private normalizeAdBooking(adBooking: MediaOperationsAdBooking): MediaOperationsAdBooking {
    return {
      ...adBooking,
      adClientId: adBooking.adClientId || 0,
      title: adBooking.title || '',
      placement: adBooking.placement || 'HOME_TOP',
      startDate: adBooking.startDate || '',
      endDate: adBooking.endDate || '',
      price: Number(adBooking.price || 0),
      paymentStatus: adBooking.paymentStatus || 'UNPAID',
      publishStatus: adBooking.publishStatus || 'DRAFT',
      salesOwner: adBooking.salesOwner || '',
      notes: adBooking.notes || '',
      createdAt: adBooking.createdAt || '',
      updatedAt: adBooking.updatedAt || ''
    };
  }

  private normalizeApprovalItem(item: MediaOperationsApprovalItem): MediaOperationsApprovalItem {
    return {
      ...item,
      id: item.id || '',
      moduleName: item.moduleName || '',
      entityId: item.entityId || 0,
      title: item.title || '',
      status: item.status || '',
      priority: item.priority || '',
      amount: item.amount == null ? null : Number(item.amount),
      dueDate: item.dueDate || null,
      createdAt: item.createdAt || '',
      actionLabel: item.actionLabel || ''
    };
  }

  private normalizeNotification(notification: MediaOperationsNotification): MediaOperationsNotification {
    return {
      ...notification,
      id: notification.id || 0,
      title: notification.title || '',
      message: notification.message || '',
      notificationType: notification.notificationType || 'INFO',
      sourceModule: notification.sourceModule || '',
      sourceEntityId: notification.sourceEntityId || null,
      readStatus: notification.readStatus || 'UNREAD',
      dueAt: notification.dueAt || null,
      createdAt: notification.createdAt || '',
      updatedAt: notification.updatedAt || ''
    };
  }

  private normalizeReminder(reminder: MediaOperationsReminder): MediaOperationsReminder {
    return {
      ...reminder,
      id: reminder.id || '',
      moduleName: reminder.moduleName || '',
      entityId: reminder.entityId || 0,
      title: reminder.title || '',
      reminderType: reminder.reminderType || '',
      dueDate: reminder.dueDate || null,
      severity: reminder.severity || 'LOW',
      description: reminder.description || ''
    };
  }

  private refreshActivityLog(): void {
    this.http.get<MediaOperationsActivityLog[]>(`${OPERATIONS_API_URL}/activity-log`).pipe(
      map((items) => items.map((item) => this.normalizeActivityLog(item))),
      catchError(() => {
        this.endpointErrorsSignal.update((errors) => ({
          ...errors,
          activityLog: 'Unable to load this Media Operations section.'
        }));
        return of([] as MediaOperationsActivityLog[]);
      })
    ).subscribe((items) => {
      this.activityLogSignal.set(items);
    });
  }

  private refreshWorkflowData(): void {
    this.refreshActivityLog();
    forkJoin({
      approvalQueue: this.http.get<MediaOperationsApprovalItem[]>(`${OPERATIONS_API_URL}/approval-queue`).pipe(catchError(() => of([] as MediaOperationsApprovalItem[]))),
      reminders: this.http.get<MediaOperationsReminder[]>(`${OPERATIONS_API_URL}/reminders`).pipe(catchError(() => of([] as MediaOperationsReminder[]))),
      notifications: this.http.get<MediaOperationsNotification[]>(`${OPERATIONS_API_URL}/notifications`).pipe(catchError(() => of([] as MediaOperationsNotification[])))
    }).subscribe(({ approvalQueue, reminders, notifications }) => {
      this.approvalQueueSignal.set(approvalQueue.map((item) => this.normalizeApprovalItem(item)));
      this.remindersSignal.set(reminders.map((item) => this.normalizeReminder(item)));
      this.notificationsSignal.set(notifications.map((item) => this.normalizeNotification(item)));
    });
  }

  private normalizeActivityLog(log: MediaOperationsActivityLog): MediaOperationsActivityLog {
    return {
      ...log,
      moduleName: log.moduleName || '',
      entityId: log.entityId || null,
      actionType: log.actionType || 'UPDATED',
      title: log.title || '',
      description: log.description || '',
      actorName: log.actorName || '',
      createdAt: log.createdAt || ''
    };
  }
}
