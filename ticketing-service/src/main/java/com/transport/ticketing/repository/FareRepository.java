package com.transport.ticketing.repository;

import com.transport.ticketing.model.FareRate;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FareRepository extends MongoRepository<FareRate, String> {
    Optional<FareRate> findByTransportType(String transportType);
}
