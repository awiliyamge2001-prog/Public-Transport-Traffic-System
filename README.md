# 🚍 Smart Public Transport & Traffic Management System

> **Service-Oriented Computing (SOC) — Microservices-Based Distributed System**

An end-to-end distributed microservices architecture for real-time public transit scheduling, road traffic monitoring, incident tracking, digital QR ticketing, and automated commuter notifications.

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client[📱 Unified Web Client / 📬 Postman] -->|OAuth 2.0 / JWT + CORS| Gateway[🌐 API Gateway :8080<br/>Rate Limiter & Token Auth]
    
    subgraph Microservices Backend (Internal Docker Network with API Key Isolation)
        Gateway -->|X-API-KEY| AuthService[👤 1. User & Auth Service :8081]
        Gateway -->|X-API-KEY| TransitService[🚌 2. Transit & Route Service :8082]
        Gateway -->|X-API-KEY| TrafficService[🚦 3. Traffic & Incident Service :8083]
        Gateway -->|X-API-KEY| TicketService[🎟️ 4. Ticketing & Booking Service :8084]
        Gateway -->|X-API-KEY| NotificationService[🔔 5. Notification & Alert Service :8085]
    end

    AuthService --> MongoDB[(🍃 MongoDB Database :27017)]
    TransitService --> MongoDB
    TrafficService --> MongoDB
    TicketService --> MongoDB
    NotificationService --> MongoDB
```

---

## 👥 Team Member Work Breakdown Matrix

| Student Name | Role | Microservice | Key Responsibilities & Endpoints |
| :--- | :--- | :--- | :--- |
| **Student 1** | Member / Gateway Lead | **API Gateway & Auth Service** | JWT Token Issuance, Gateway Routing, Rate Limiting, CORS, `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/users` |
| **Student 2** | Member | **Transit & Route Service** | API Key Security, Bus/Train routes, stops, timetable schedules, fleet tracking: `/api/v1/transit/routes`, `/api/v1/transit/schedules`, `/api/v1/transit/vehicles` |
| **Student 3** | Member | **Traffic & Incident Service** | API Key Security, Road incident reporting, severity levels, live congestion telemetry: `/api/v1/traffic/incidents`, `/api/v1/traffic/congestion`, `/api/v1/traffic/summary` |
| **Student 4** | Member | **Ticketing & Booking Service** | API Key Security, Digital ticket reservation, dynamic fare estimation, QR validation: `/api/v1/tickets/book`, `/api/v1/tickets/{id}/validate`, `/api/v1/tickets/fares` |
| **Student 5** | Member | **Notification Service & Client** | API Key Security, Public broadcast dispatch, user delay alerts, unified responsive frontend: `/api/v1/notifications/broadcast`, `/api/v1/notifications/send` |

---

## 🚀 Quick Start with Docker

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Docker Compose v2.0+)

### 1. Launch All Services & MongoDB
Run the following command in the root directory:

```bash
docker compose up --build -d
```

### 2. Verify Containers
```bash
docker compose ps
```

All 8 containers will be running:
1. `transport-mongodb` (MongoDB database :27017)
2. `transport-auth-service` (Spring Boot :8081)
3. `transport-transit-service` (Spring Boot :8082)
4. `transport-traffic-service` (Spring Boot :8083)
5. `transport-ticketing-service` (Spring Boot :8084)
6. `transport-notification-service` (Spring Boot :8085)
7. `transport-api-gateway` (Central Gateway :8080)
8. `transport-client-app` (Web Frontend :3000)

### 3. Open Web Client
Open your browser and navigate to: **[http://localhost:3000](http://localhost:3000)**

---

## 📖 Interactive Swagger UI / OpenAPI 3.0 URLs

Each microservice generates live Swagger UI documentation:

| Service | Swagger UI URL | Raw OpenAPI JSON |
| :--- | :--- | :--- |
| **Central Gateway** | [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html) | [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs) |
| **Auth & User Service** | [http://localhost:8081/swagger-ui.html](http://localhost:8081/swagger-ui.html) | [http://localhost:8081/v3/api-docs](http://localhost:8081/v3/api-docs) |
| **Transit & Route Service** | [http://localhost:8082/swagger-ui.html](http://localhost:8082/swagger-ui.html) | [http://localhost:8082/v3/api-docs](http://localhost:8082/v3/api-docs) |
| **Traffic & Incident Service** | [http://localhost:8083/swagger-ui.html](http://localhost:8083/swagger-ui.html) | [http://localhost:8083/v3/api-docs](http://localhost:8083/v3/api-docs) |
| **Ticketing & Booking Service** | [http://localhost:8084/swagger-ui.html](http://localhost:8084/swagger-ui.html) | [http://localhost:8084/v3/api-docs](http://localhost:8084/v3/api-docs) |
| **Notification Service** | [http://localhost:8085/swagger-ui.html](http://localhost:8085/swagger-ui.html) | [http://localhost:8085/v3/api-docs](http://localhost:8085/v3/api-docs) |

---

## 📬 Postman Collection & Testing

Pre-configured Postman files are available inside the `/postman` directory:

1. Import `postman/Public_Transport_Traffic_System.postman_collection.json`
2. Import `postman/Public_Transport_Traffic_System.postman_environment.json`
3. Select the **"Public Transport System - Local Docker"** environment in Postman.
4. Execute `00. Auth & User Service -> Login`. The test script automatically saves the `{{jwt_token}}` into your environment!
5. Run all endpoint tests across Transit, Traffic, Ticketing, Notifications, and Security isolation.

---

## 🔒 Security Specifications

### 1. Gateway Level (Public Entrypoint)
- **OAuth 2.0 / JWT Auth**: Unauthenticated requests to protected endpoints return `401 Unauthorized`.
- **CORS Policy**: Configured to safely permit request origins from web/mobile clients (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`).
- **Rate Limiter**: Token-bucket / IP-window throttler rejecting excess requests with `429 Too Many Requests`.

### 2. Microservice Level (Internal Isolation)
- **API Key Verification**: Direct calls to backend microservice ports (e.g. `http://localhost:8082/api/v1/...`) without the valid header `X-API-KEY: secret-internal-key-2026` are rejected with `403 Forbidden`.

---

## 🔑 Test Credentials & Demo Accounts

| Role | Email | Password | Pre-seeded Details |
| :--- | :--- | :--- | :--- |
| **Commuter** | `kamal@transport.lk` | `password123` | Active user with pre-seeded tickets and alerts |
| **Administrator** | `admin@transport.lk` | `password123` | System admin privileges |

**Internal API Key**: `secret-internal-key-2026`  
**Internal Header**: `X-API-KEY: secret-internal-key-2026`
