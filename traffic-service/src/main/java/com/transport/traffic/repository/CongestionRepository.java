package com.transport.traffic.repository;

import com.transport.traffic.model.CongestionZone;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CongestionRepository extends MongoRepository<CongestionZone, String> {
    List<CongestionZone> findByCongestionLevel(String congestionLevel);
}
