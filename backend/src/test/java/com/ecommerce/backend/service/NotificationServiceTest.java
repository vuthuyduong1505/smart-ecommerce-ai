package com.ecommerce.backend.service;

import com.ecommerce.backend.model.Notification;
import com.ecommerce.backend.repository.NotificationRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private NotificationService notificationService;

    @Test
    @DisplayName("markAsRead & markAllAsRead - Đánh dấu thông báo đã đọc")
    void markRead_success() {
        Notification n = new Notification("u1", "Title", "Message", "ORDER_STATUS", "ord1");
        n.setId("n1");
        assertFalse(n.getIsRead());

        when(notificationRepository.findByIdAndUserId("n1", "u1")).thenReturn(Optional.of(n));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(i -> i.getArgument(0));

        Notification updated = notificationService.markAsRead("u1", "n1");
        assertTrue(updated.getIsRead());

        Notification n2 = new Notification("u1", "T2", "M2", "ORDER_STATUS", "ord2");
        when(notificationRepository.findByUserIdAndIsReadFalse("u1")).thenReturn(List.of(n2));
        notificationService.markAllAsRead("u1");
        assertTrue(n2.getIsRead());
        verify(notificationRepository).saveAll(anyList());
    }
}
