# 🚍 TransitFlow — Smart Public Transport & Traffic Management System

[![Architecture](https://img.shields.io/badge/Architecture-Microservices-0ea5e9?style=flat-square)](#-system-architecture)
[![Backend](https://img.shields.io/badge/Backend-Spring%20Boot%203.2%20%7C%20Java%2017-6db33f?style=flat-square)](https://spring.io/)
[![Database](https://img.shields.io/badge/Database-MongoDB%205.0-47a248?style=flat-square)](https://www.mongodb.com/)
[![Gateway](https://img.shields.io/badge/API%20Gateway-Port%208080%20(JWT%20%2B%20Rate%20Limiter)-818cf8?style=flat-square)](#-interactive-swagger-ui--openapi-30-urls)
[![Docker](https://img.shields.io/badge/Containers-8%20Docker%20Services-2496ed?style=flat-square)](https://www.docker.com/)

> **Service-Oriented Computing (SOC) Distributed Architecture**
> An end-to-end distributed system for real-time metropolitan public transit scheduling, road traffic incident monitoring, congestion telemetry, contactless digital QR ticketing, and automated multi-channel commuter advisory notifications.

---

## 🏛️ System Architecture

```mermaid
graph TD
    Client[📱 Modern Web Client / 📬 Postman] -->|OAuth 2.0 / JWT Bearer Token| Gateway[🌐 Central API Gateway :8080<br/>Rate Limiting & JWT Validation]
    
    subgraph Microservices Backend (Internal Docker Network with X-API-KEY Isolation)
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

## 👥 Member Work Breakdown Matrix (5 Services)

| Branch / Role | Microservice | Responsibilities & Endpoints |
| :--- | :--- | :--- |
| **`feature/auth-service`** | **API Gateway & Auth Service** | JWT Token Issuance, Gateway Routing, Rate Limiting (100 req/min), CORS, `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/users` |
| **`feature/transit-service`** | **Transit & Route Service** | API Key Security, Bus/Train routes, stops, timetable schedules, live GPS fleet tracking: `/api/v1/transit/routes`, `/api/v1/transit/schedules`, `/api/v1/transit/vehicles` |
| **`feature/traffic-service`** | **Traffic & Incident Service** | API Key Security, Road incident reporting, severity levels, live congestion telemetry: `/api/v1/traffic/incidents`, `/api/v1/traffic/congestion`, `/api/v1/traffic/summary` |
| **`feature/ticketing-service`** | **Ticketing & Booking Service** | API Key Security, Digital transit pass reservation, dynamic fare estimation, QR turnstile validation: `/api/v1/tickets/book`, `/api/v1/tickets/{id}/validate`, `/api/v1/tickets/fares` |
| **`feature/notification-service`** | **Notification Service & Web App** | API Key Security, Public advisory dispatch, commuter SMS/Push alerts, modern responsive frontend: `/api/v1/notifications/broadcast`, `/api/v1/notifications/send` |

---

## 🚀 Quick Start Guide

### Option A: Docker Compose (Full Multi-Container Deployment)

```bash
# 1. Build and run all 8 containers in background
docker compose up --build -d

# 2. Check running container health
docker compose ps
```

| Container Name | Service | Exposed Port |
| :--- | :--- | :--- |
| `transport-mongodb` | MongoDB 5.0 Database | `27017` |
| `transport-api-gateway` | Spring Cloud Gateway + Auth Proxy | `8080` |
| `transport-auth-service` | User & JWT Service | `8081` |
| `transport-transit-service` | Routes & Fleet Management | `8082` |
| `transport-traffic-service` | Incidents & Road Congestion | `8083` |
| `transport-ticketing-service` | QR Passes & Turnstile Verification | `8084` |
| `transport-notification-service`| Broadcast & Commuter Alerts | `8085` |
| `transport-client-app` | Modern Nginx Web Dashboard | `3000` |

---

### Option B: Standalone Node.js Mode (Fast Demo / Local Dev)

```bash
npm install
npm start
```
Access the application immediately at: **[http://localhost:5000](http://localhost:5000)**

---

## 📖 Interactive Swagger UI & OpenAPI 3.0 Documentation

Each microservice exposes dedicated OpenAPI 3.0 documentation:

| Service | Swagger UI Interface | OpenAPI Specification |
| :--- | :--- | :--- |
| **Central Gateway** | [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html) | [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs) |
| **Auth & User Service** | [http://localhost:8081/swagger-ui.html](http://localhost:8081/swagger-ui.html) | [http://localhost:8081/v3/api-docs](http://localhost:8081/v3/api-docs) |
| **Transit & Route Service** | [http://localhost:8082/swagger-ui.html](http://localhost:8082/swagger-ui.html) | [http://localhost:8082/v3/api-docs](http://localhost:8082/v3/api-docs) |
| **Traffic & Incident Service** | [http://localhost:8083/swagger-ui.html](http://localhost:8083/swagger-ui.html) | [http://localhost:8083/v3/api-docs](http://localhost:8083/v3/api-docs) |
| **Ticketing & Booking Service** | [http://localhost:8084/swagger-ui.html](http://localhost:8084/swagger-ui.html) | [http://localhost:8084/v3/api-docs](http://localhost:8084/v3/api-docs) |
| **Notification Service** | [http://localhost:8085/swagger-ui.html](http://localhost:8085/swagger-ui.html) | [http://localhost:8085/v3/api-docs](http://localhost:8085/v3/api-docs) |

---

## 📬 Postman Automated Test Suite

A complete test collection is provided under `postman/`:

1. Import `postman/Public_Transport_Traffic_System.postman_collection.json` into Postman.
2. Import `postman/Public_Transport_Traffic_System.postman_environment.json`.
3. Set Active Environment to **"Public Transport System - Local Docker"**.
4. Run `00. Auth & User Service -> Login` (Automatically saves `{{jwt_token}}`).
5. Run the full collection to verify all services and API key isolation checks.

---

## 🔒 Security Architecture

1. **Central Gateway Authentication (OAuth 2.0 / JWT)**:
   - External clients authenticate via `/api/v1/auth/login` to obtain an HMAC-SHA256 signed JWT Bearer Token.
   - Protected API routes reject requests without a valid token.
2. **Internal API Key Isolation**:
   - Backend microservices enforce the `X-API-KEY: secret-internal-key-2026` header.
   - Unauthorized direct external requests bypass attempts are rejected with `HTTP 403 Forbidden`.
3. **Rate Limiting**:
   - Token bucket algorithm throttles abuse to **100 requests per minute** per client IP.

---

## 🌿 Git Branches & Repository Structure

- `main` — Unified distribution containing all 5 services, API Gateway, and web client.
- `feature/auth-service` — Auth microservice & JWT token generator.
- `feature/transit-service` — Transit lines, stops, schedules, and fleet.
- `feature/traffic-service` — Road incidents, hazards, and congestion.
- `feature/ticketing-service` — Dynamic fares, bookings, QR turnstile passes.
- `feature/notification-service` — Alert broadcasting and user notifications.
