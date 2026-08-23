package com.transport.traffic.repository;

import com.transport.traffic.model.TrafficIncident;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrafficIncidentRepository extends MongoRepository<TrafficIncident, String> {
    List<TrafficIncident> findByStatus(String status);
    List<TrafficIncident> findBySeverity(String severity);
}
