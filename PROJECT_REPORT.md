# 🚍 PROJECT TECHNICAL REPORT
## Distributed Smart Public Transport & Traffic Management System
### Service-Oriented Computing (SOC) & Microservices Architecture

---

## 📑 TABLE OF CONTENTS
1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Objectives](#2-problem-statement--objectives)
3. [System Architecture & Design Patterns](#3-system-architecture--design-patterns)
4. [Microservices Breakdown (5 Services)](#4-microservices-breakdown-5-services)
   - 4.1 Authentication & User Service (Port 8081)
   - 4.2 Transit & Fleet Management Service (Port 8082)
   - 4.3 Traffic & Incident Monitoring Service (Port 8083)
   - 4.4 Digital Ticketing & Fare Calculation Service (Port 8084)
   - 4.5 Notification & Advisory Broadcast Service (Port 8085)
5. [Central API Gateway & Security Architecture](#5-central-api-gateway--security-architecture)
   - 5.1 JWT Token Lifecycle & OAuth 2.0 Flow
   - 5.2 Internal Service API Key Isolation (`X-API-KEY`)
   - 5.3 Token Bucket Rate Limiting
6. [Database Schema & Data Persistence (MongoDB)](#6-database-schema--data-persistence-mongodb)
7. [Enterprise Frontend UI / UX Architecture](#7-enterprise-frontend-ui--ux-architecture)
8. [Group Member Work Allocation Matrix](#8-group-member-work-allocation-matrix)
9. [Comprehensive API Reference Table](#9-comprehensive-api-reference-table)
10. [Containerization & Docker Orchestration](#10-containerization--docker-orchestration)
11. [Testing, Quality Assurance & Postman Validation](#11-testing-quality-assurance--postman-validation)
12. [Conclusion & Future Roadmap](#12-conclusion--future-roadmap)

---

## 1. Executive Summary

Urban transport systems in rapidly growing metropolitan regions experience severe congestion, lack of inter-modal synchronization, slow emergency incident clearance, and fragmented ticketing systems.

**TransitFlow** is a distributed, service-oriented smart city platform engineered using **Spring Boot 3.2, Java 17, MongoDB 5.0/4.4, Docker Compose, and a modern SPA Frontend**. The architecture strictly adopts **Microservices Principles**, decoupling core business domains into autonomous services interconnected through a **Central API Gateway** with HMAC-SHA256 JWT security, internal API-key isolation filters, and token-bucket rate limiters.

---

## 2. Problem Statement & Objectives

### 2.1 Key Challenges
- **Commuter Uncertainty**: Inability to track live vehicle positions, route delays, or ETA in real-time.
- **Traffic Congestion Bottlenecks**: Delayed reporting of road blockages and accidents, leading to cascade traffic jams.
- **Inefficient Fare Collection**: Paper-based ticketing creating turnstile bottlenecks and high operational overhead.
- **Monolithic Vulnerability**: Single-point failure in legacy unified transport portals.

### 2.2 System Objectives
1. Implement a distributed **Service-Oriented Architecture (SOA)** with 5 microservices.
2. Establish a secure **Central API Gateway** handling reverse proxying, JWT validation, and DDoS rate limiting.
3. Provide **Zero-Trust Microservice Isolation** preventing unauthorized direct external access.
4. Support **Real-Time GPS Fleet Telemetry**, automated congestion monitoring, and instant QR pass generation.
5. Provide a **responsive modern Single Page Application (SPA)** with glassmorphism visual design.

---

## 3. System Architecture & Design Patterns

The system implements the **API Gateway Pattern**, **Database-per-Service Pattern**, and **Token-Based Authentication Pattern**.

```mermaid
graph TD
    UserClient[💻 Modern Web Client :3000 / :5000] -->|JWT Bearer Token + REST| APIGateway[🌐 Central API Gateway :8080<br/>Rate Limiting & Authentication Filter]
    PostmanClient[📬 Postman Automated Test Suite] -->|JWT Bearer Token + REST| APIGateway

    subgraph "Zero-Trust Internal Network (X-API-KEY Protected)"
        APIGateway -->|X-API-KEY: secret-key| SvcAuth[👤 Auth & User Service :8081]
        APIGateway -->|X-API-KEY: secret-key| SvcTransit[🚌 Transit & Route Service :8082]
        APIGateway -->|X-API-KEY: secret-key| SvcTraffic[🚦 Traffic & Incident Service :8083]
        APIGateway -->|X-API-KEY: secret-key| SvcTicket[🎟️ Ticketing & Fare Service :8084]
        APIGateway -->|X-API-KEY: secret-key| SvcNotif[🔔 Notification & Alert Service :8085]
    end

    SvcAuth --> DBAuth[(🍃 auth_db)]
    SvcTransit --> DBTransit[(🍃 transit_db)]
    SvcTraffic --> DBTraffic[(🍃 traffic_db)]
    SvcTicket --> DBTicket[(🍃 ticketing_db)]
    SvcNotif --> DBNotif[(🍃 notification_db)]
```

---

## 4. Microservices Breakdown (5 Services)

### 4.1 Authentication & User Service (`Port 8081`)
- **Domain**: Identity & Access Management (IAM), User Profile Management.
- **Technologies**: Spring Boot 3.2, Spring Security, jjwt (Java JWT), MongoDB.
- **Key Responsibilities**:
  - User registration with BCrypt password hashing.
  - JWT generation containing `userId`, `email`, and `role` claims.
  - Profile retrieval and administrative user querying.

### 4.2 Transit & Fleet Management Service (`Port 8082`)
- **Domain**: Multi-modal public transit routes, timetable schedules, vehicle GPS telemetry.
- **Key Responsibilities**:
  - Management of bus and express train route networks, stop sequences, and distances.
  - Fleet tracking with active vehicle coordinates, capacities, and service statuses (`IN_SERVICE`, `MAINTENANCE`, `OUT_OF_SERVICE`).
  - Filtering transit modes (`BUS`, `TRAIN`).

### 4.3 Traffic & Incident Monitoring Service (`Port 8083`)
- **Domain**: Real-time road hazard reports, accident triage, and congestion zones.
- **Key Responsibilities**:
  - Incident intake with severity grading (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
  - Automated clearance time estimations and spatial coordinates.
  - Congestion telemetry tracking average flow speed (km/h) and passenger delay durations.

### 4.4 Digital Ticketing & Fare Calculation Service (`Port 8084`)
- **Domain**: Automated fare computation, ticket booking, QR turnstile clearance.
- **Key Responsibilities**:
  - Distance-based dynamic fare formula: $\text{Fare} = \text{BaseFare} + (\text{DistanceKm} \times \text{PerKmRate})$.
  - Cryptographic QR code pass generation (`VALID`, `USED`, `CANCELLED`).
  - Automated NFC/QR turnstile barcode validation.

### 4.5 Notification & Advisory Broadcast Service (`Port 8085`)
- **Domain**: Commuter alert dissemination and public emergency broadcasts.
- **Key Responsibilities**:
  - City-wide public broadcast advisories (`TRAFFIC_ALERT`, `DELAY_WARNING`, `WEATHER_ADVISORY`).
  - Personalized journey update push/SMS notifications.
  - Real-time unread counter tracking and mark-as-read lifecycle.

---

## 5. Central API Gateway & Security Architecture

### 5.1 Central Gateway Routing & JWT Validation
All external traffic arrives at **`http://localhost:8080/api/v1/*`**. The Gateway inspects the `Authorization: Bearer <token>` header:
- Validates token signature with HMAC-SHA256 secret.
- Verifies expiration timestamp ($24\text{ hours}$).
- Rejects unauthenticated requests with `HTTP 401 Unauthorized`.

### 5.2 Internal Service Isolation (`X-API-KEY`)
To enforce defense-in-depth, each microservice implements a custom `ApiKeyFilter`:
- Requires `X-API-KEY: secret-internal-key-2026`.
- Direct external attempts bypassing the API Gateway are immediately terminated with `HTTP 403 Forbidden`.

### 5.3 Token Bucket Rate Limiter
Prevents DDoS and abuse by enforcing a **100 requests per minute** quota per client IP address.

---

## 6. Database Schema & Data Persistence (MongoDB)

| Database | Collection | Primary Fields |
| :--- | :--- | :--- |
| **`auth_db`** | `users` | `_id`, `name`, `email`, `passwordHash`, `role` (`COMMUTER`/`ADMIN`), `phone`, `createdAt` |
| **`transit_db`** | `routes`<br/>`vehicles` | `routeNumber`, `name`, `transportType`, `origin`, `destination`, `stops[]`, `distanceKm`<br/>`registrationNumber`, `type`, `capacity`, `status`, `currentLocation` |
| **`traffic_db`** | `traffic_incidents`<br/>`congestion_zones` | `title`, `location`, `severity`, `status`, `estimatedClearanceMinutes`<br/>`zoneName`, `congestionLevel`, `averageSpeedKmh`, `delayMinutes` |
| **`ticketing_db`** | `tickets`<br/>`fare_rates` | `userId`, `routeId`, `transportType`, `fareAmount`, `status`, `qrCode`<br/>`transportType`, `baseFare`, `perKmRate`, `currency` |
| **`notification_db`** | `notifications` | `userId`, `title`, `message`, `type`, `channel`, `isRead`, `createdAt` |

---

## 7. Enterprise Frontend UI / UX Architecture

The client application (`client-app/public/`) is crafted with modern design principles:
- **Layout**: Left-hand persistent navigation sidebar with collapsible mobile drawer.
- **Glassmorphism Design System**: Custom CSS variables, dark space background (`#050d1a`), neon accent glows, and blurred backdrops.
- **Visual Imagery**: 4 high-definition generative assets integrated into Hero, Traffic, Transit, and Ticketing sections.
- **Performance**: Shimmer skeleton screen loaders instead of intrusive loading spinners.
- **Feedback**: Floating toast notifications for real-time validation and operational alerts.

---

## 8. Group Member Work Allocation Matrix

| Member / Role | Assigned Microservice | Key Deliverables |
| :--- | :--- | :--- |
| **Member 1 (Lead)** | **API Gateway & Auth Service** | JWT Token generation, Gateway routing filter, rate limiting, login/registration controllers, security architecture. |
| **Member 2** | **Transit & Fleet Service** | Bus/Train route CRUD, timetable schedules, vehicle GPS coordinates, stop sequence arrays. |
| **Member 3** | **Traffic & Incident Service** | Road hazard reporting, congestion level metrics, severity calculations, incident clearance estimation. |
| **Member 4** | **Ticketing & Fare Service** | Fare rate formulas, booking pass lifecycle, turnstile QR code generation and validation. |
| **Member 5** | **Notification Service & Frontend** | Push/SMS alert broadcasting, notification feed, modern responsive SPA UI and CSS design system. |

---

## 9. Comprehensive API Reference Table

| Microservice | Method | Endpoint Path | Auth Required | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/login` | No | Authenticate user and obtain JWT token |
| **Auth** | `POST` | `/api/v1/auth/register` | No | Register new commuter profile |
| **Auth** | `GET` | `/api/v1/auth/users` | Yes (JWT) | List all registered users (Admin only) |
| **Transit** | `GET` | `/api/v1/transit/routes` | Yes (JWT) | Retrieve all bus and train routes |
| **Transit** | `GET` | `/api/v1/transit/vehicles` | Yes (JWT) | Retrieve active fleet GPS telemetry |
| **Traffic** | `GET` | `/api/v1/traffic/incidents` | Yes (JWT) | Retrieve active road incidents |
| **Traffic** | `POST` | `/api/v1/traffic/incidents` | Yes (JWT) | Report new traffic incident / hazard |
| **Traffic** | `GET` | `/api/v1/traffic/congestion` | Yes (JWT) | Retrieve live road congestion zones |
| **Ticketing** | `POST` | `/api/v1/tickets/book` | Yes (JWT) | Book digital transit pass & calculate fare |
| **Ticketing** | `GET` | `/api/v1/tickets/user/{userId}` | Yes (JWT) | Retrieve user's digital tickets |
| **Ticketing** | `POST` | `/api/v1/tickets/{id}/validate` | Yes (JWT) | Scan & validate QR pass at turnstile |
| **Notification** | `POST` | `/api/v1/notifications/broadcast`| Yes (JWT) | Broadcast public advisory to all commuters |
| **Notification** | `GET` | `/api/v1/notifications/user/{id}`| Yes (JWT) | Retrieve user notifications feed |

---

## 10. Containerization & Docker Orchestration

The deployment utilizes multi-stage Docker builds orchestrated via `docker-compose.yml`:
```bash
# Launch entire distributed system
docker compose up --build -d

# Verify all 8 running containers
docker compose ps
```

- Multi-stage Maven builds create lightweight alpine JRE images ($< 180\text{ MB}$).
- Services communicate via the internal Docker bridge network (`transport-network`).
- Automated container self-healing with `restart: unless-stopped`.

---

## 11. Testing, Quality Assurance & Postman Validation

### 11.1 Postman Automated Collection
Located in `postman/Public_Transport_Traffic_System.postman_collection.json`:
1. **Auth Suite**: Validates token generation and password verification.
2. **Transit Suite**: Verifies route stop sequencing and transport mode filters.
3. **Traffic Suite**: Verifies incident severity assignment and speed metrics.
4. **Ticketing Suite**: Tests dynamic fare calculation and turnstile validation logic.
5. **Security Isolation Suite**: Confirms direct backend calls without `X-API-KEY` return `HTTP 403 Forbidden`.

### 11.2 MongoDB Compass Verification
All 5 databases (`auth_db`, `transit_db`, `traffic_db`, `ticketing_db`, `notification_db`) verified running on `mongodb://127.0.0.1:27017/`.

---

## 12. Conclusion & Future Roadmap

The **TransitFlow** platform successfully demonstrates an enterprise-grade, distributed microservices implementation for metropolitan transit and traffic management. 

### Future Roadmap
1. **IoT Bus Telemetry**: Integrating MQTT brokers for sub-second GPS beacon streaming.
2. **AI Congestion Forecasting**: Machine Learning models predicting traffic jams 30 minutes in advance.
3. **Contactless NFC Mobile Wallet**: Integration with Apple Wallet and Google Pay transit cards.
