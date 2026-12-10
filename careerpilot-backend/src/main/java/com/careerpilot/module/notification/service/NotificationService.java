package com.careerpilot.module.notification.service;

import com.careerpilot.module.notification.dto.NotificationDto;

import java.util.List;
import java.util.UUID;

public interface NotificationService {
    List<NotificationDto> getUserNotifications(UUID userId);
    long getUnreadCount(UUID userId);
    void markAsRead(UUID userId, UUID notificationId);
    void markAllAsRead(UUID userId);
    NotificationDto createNotification(UUID userId, String title, String message, String type, String linkPath);
}
