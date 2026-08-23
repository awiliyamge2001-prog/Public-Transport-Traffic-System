package com.transport.transit;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(
    info = @Info(
        title = "Transit & Route Microservice API",
        version = "1.0",
        description = "Service-Oriented Computing - Transit Routes, Schedules and Fleet Microservice"
    )
)
public class TransitServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(TransitServiceApplication.class, args);
    }
}
