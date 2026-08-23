package com.transport.transit.repository;

import com.transport.transit.model.TransitRoute;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RouteRepository extends MongoRepository<TransitRoute, String> {
    List<TransitRoute> findByTransportType(String transportType);
    List<TransitRoute> findByActive(boolean active);
}
