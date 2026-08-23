package com.transport.notification.repository;

import com.transport.notification.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByUserIdOrUserId(String userId, String broadcastTag);
    List<Notification> findByUserId(String userId);
}
