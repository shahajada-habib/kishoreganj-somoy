package com.prantosoft.newsportal.operations;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

import com.prantosoft.newsportal.security.CurrentUserService;

import org.springframework.stereotype.Service;

@Service
public class OperationsWorkflowService {

    private final OperationsAdBookingRepository adBookingRepository;
    private final CurrentUserService currentUserService;

    public OperationsWorkflowService(
            OperationsAdBookingRepository adBookingRepository,
            CurrentUserService currentUserService) {
        this.adBookingRepository = adBookingRepository;
        this.currentUserService = currentUserService;
    }

    public List<OperationsApprovalQueueItemDto> approvalQueue() {
        currentUserService.requireEditorOrAdmin("view operations approval queue");
        return campaignFollowUps()
                .sorted(Comparator.comparing(OperationsApprovalQueueItemDto::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public List<OperationsReminderResponseDto> reminders() {
        currentUserService.requireEditorOrAdmin("view operations reminders");
        LocalDate today = LocalDate.now(ZoneId.systemDefault());
        LocalDate soon = today.plusDays(7);
        return adBookingReminders(today, soon)
                .sorted(Comparator.comparing(OperationsReminderResponseDto::getDueDate, Comparator.nullsLast(Comparator.naturalOrder())))
                .toList();
    }

    private Stream<OperationsApprovalQueueItemDto> campaignFollowUps() {
        return adBookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter((item) -> item.getPublishStatus() == OperationsAdPublishStatus.DRAFT || item.getPublishStatus() == OperationsAdPublishStatus.SCHEDULED)
                .map((item) -> approval("ad-booking-" + item.getId(), "Ad Bookings", item.getId(), item.getTitle(), item.getPublishStatus().name(), null, item.getPrice(), item.getEndDate(), item.getCreatedAt(), "Check campaign status"));
    }

    private Stream<OperationsReminderResponseDto> adBookingReminders(LocalDate today, LocalDate soon) {
        return adBookingRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter((item) -> item.getPublishStatus() == OperationsAdPublishStatus.SCHEDULED || item.getPublishStatus() == OperationsAdPublishStatus.RUNNING)
                .filter((item) -> item.getEndDate() != null && !item.getEndDate().isAfter(soon))
                .map((item) -> reminder("ad-booking-" + item.getId(), "Ad Bookings", item.getId(), item.getTitle(), "Campaign ending", item.getEndDate(), severity(item.getEndDate(), today), "Ad booking is scheduled or ending soon."));
    }

    private OperationsApprovalQueueItemDto approval(String id, String moduleName, Long entityId, String title, String status, String priority, BigDecimal amount, LocalDate dueDate, java.time.LocalDateTime createdAt, String actionLabel) {
        OperationsApprovalQueueItemDto item = new OperationsApprovalQueueItemDto();
        item.setId(id);
        item.setModuleName(moduleName);
        item.setEntityId(entityId);
        item.setTitle(title);
        item.setStatus(status);
        item.setPriority(priority);
        item.setAmount(amount);
        item.setDueDate(dueDate);
        item.setCreatedAt(createdAt);
        item.setActionLabel(actionLabel);
        return item;
    }

    private OperationsReminderResponseDto reminder(String id, String moduleName, Long entityId, String title, String reminderType, LocalDate dueDate, OperationsReminderSeverity severity, String description) {
        OperationsReminderResponseDto item = new OperationsReminderResponseDto();
        item.setId(id);
        item.setModuleName(moduleName);
        item.setEntityId(entityId);
        item.setTitle(title);
        item.setReminderType(reminderType);
        item.setDueDate(dueDate);
        item.setSeverity(severity);
        item.setDescription(description);
        return item;
    }

    private OperationsReminderSeverity severity(LocalDate dueDate, LocalDate today) {
        if (dueDate == null) {
            return OperationsReminderSeverity.LOW;
        }
        if (dueDate.isBefore(today)) {
            return OperationsReminderSeverity.URGENT;
        }
        long days = java.time.temporal.ChronoUnit.DAYS.between(today, dueDate);
        if (days <= 1) {
            return OperationsReminderSeverity.HIGH;
        }
        if (days <= 3) {
            return OperationsReminderSeverity.MEDIUM;
        }
        return OperationsReminderSeverity.LOW;
    }
}
