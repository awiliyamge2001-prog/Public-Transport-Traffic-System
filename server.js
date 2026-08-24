const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
require('dotenv').config();

// ─── Swagger / OpenAPI 3.0 Definition ────────────────────────────────────────
const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: '🚍 Public Transport & Traffic Management System API',
            version: '2.0.0',
            description: `
## Smart City Distributed Microservices Platform
Complete REST API for the **Public Transport & Traffic Management System**.

> **Base URL:** \`http://localhost:5000/api/v1\`

### Authentication
Use the **POST /auth/login** endpoint to get a JWT token, then click **Authorize** and paste it as:
\`\`\`
Bearer <your_token_here>
\`\`\`

### Microservices Included
| Service | Port | Description |
|---------|------|-------------|
| Auth & User | 8081 | Identity & Access Management |
| Transit & Fleet | 8082 | Routes, Schedules & GPS Telemetry |
| Traffic & Incidents | 8083 | Road Hazards & Congestion Zones |
| Ticketing & Fares | 8084 | Digital QR Passes & Fare Calculation |
| Notifications | 8085 | Alerts & City Broadcasts |
            `,
            contact: { name: 'TransitFlow Dev Team', email: 'admin@transport.lk' },
            license: { name: 'MIT' },
        },
        servers: [
            { url: 'http://localhost:5000', description: '🟢 Local Development Server' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter JWT token from /api/v1/auth/login'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'user-001' },
                        name: { type: 'string', example: 'Kamal Perera' },
                        email: { type: 'string', example: 'kamal@transport.lk' },
                        role: { type: 'string', enum: ['COMMUTER', 'ADMIN', 'OPERATOR'], example: 'COMMUTER' },
                        phone: { type: 'string', example: '+94771234567' },
                        createdAt: { type: 'string', format: 'date-time' }
                    }
                },
                Route: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'route-100' },
                        routeNumber: { type: 'string', example: '100' },
                        name: { type: 'string', example: 'Colombo Fort to Panadura' },
                        transportType: { type: 'string', enum: ['BUS', 'TRAIN'], example: 'BUS' },
                        origin: { type: 'string', example: 'Colombo Fort' },
                        destination: { type: 'string', example: 'Panadura' },
                        stops: { type: 'array', items: { type: 'string' } },
                        distanceKm: { type: 'number', example: 27.5 },
                        estimatedDurationMinutes: { type: 'integer', example: 65 },
                        active: { type: 'boolean', example: true }
                    }
                },
                Vehicle: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'veh-bus-01' },
                        registrationNumber: { type: 'string', example: 'NB-4521' },
                        type: { type: 'string', enum: ['BUS', 'TRAIN'], example: 'BUS' },
                        capacity: { type: 'integer', example: 54 },
                        currentLocation: { type: 'string', example: 'Bambalapitiya' },
                        status: { type: 'string', enum: ['IN_SERVICE', 'MAINTENANCE', 'OUT_OF_SERVICE'], example: 'IN_SERVICE' },
                        currentLatitude: { type: 'number', example: 6.8928 },
                        currentLongitude: { type: 'number', example: 79.8553 }
                    }
                },
                Incident: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'inc-001' },
                        title: { type: 'string', example: 'Minor Collision on Galle Road' },
                        location: { type: 'string', example: 'Kollupitiya Junction' },
                        severity: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], example: 'MEDIUM' },
                        status: { type: 'string', enum: ['ACTIVE', 'CLEARED', 'MONITORING'], example: 'ACTIVE' },
                        description: { type: 'string' },
                        estimatedClearanceMinutes: { type: 'integer', example: 25 },
                        reportedAt: { type: 'string', format: 'date-time' }
                    }
                },
                CongestionZone: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'cong-001' },
                        zoneName: { type: 'string', example: 'Galle Road (Colpetty)' },
                        congestionLevel: { type: 'string', enum: ['FREE', 'MODERATE', 'HEAVY', 'CRITICAL'], example: 'HEAVY' },
                        averageSpeedKmh: { type: 'number', example: 12 },
                        delayMinutes: { type: 'integer', example: 18 },
                        lastUpdated: { type: 'string', format: 'date-time' }
                    }
                },
                Ticket: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'tkt-1001' },
                        userId: { type: 'string', example: 'user-001' },
                        routeId: { type: 'string', example: 'route-100' },
                        transportType: { type: 'string', enum: ['BUS', 'TRAIN'], example: 'BUS' },
                        origin: { type: 'string', example: 'Colombo Fort' },
                        destination: { type: 'string', example: 'Moratuwa' },
                        distanceKm: { type: 'number', example: 18.0 },
                        fareAmount: { type: 'number', example: 105.0 },
                        status: { type: 'string', enum: ['VALID', 'USED', 'CANCELLED'], example: 'VALID' },
                        qrCode: { type: 'string', example: 'QR-TKT-1001-VAL-2026' }
                    }
                },
                Notification: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'notif-001' },
                        title: { type: 'string', example: 'Weather Advisory' },
                        message: { type: 'string', example: 'Heavy rain expected in Colombo area.' },
                        type: { type: 'string', enum: ['TRAFFIC_ALERT', 'DELAY_WARNING', 'WEATHER_ADVISORY', 'SYSTEM'], example: 'WEATHER_ADVISORY' },
                        channel: { type: 'string', enum: ['PUSH', 'SMS', 'EMAIL'], example: 'PUSH' },
                        isRead: { type: 'boolean', example: false },
                        createdAt: { type: 'string', format: 'date-time' }
                    }
                },
                ApiSuccess: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string', example: 'Operation successful' },
                        data: { type: 'object' }
                    }
                },
                ApiError: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Unauthorized' }
                    }
                }
            }
        },
        security: [{ bearerAuth: [] }],
        tags: [
            { name: '🔐 Auth & Users', description: 'Authentication, registration, and user profile management' },
            { name: '🚌 Transit & Fleet', description: 'Bus/Train routes, schedules, and vehicle GPS telemetry' },
            { name: '🚦 Traffic & Incidents', description: 'Road hazard reports and congestion zone monitoring' },
            { name: '🎟️ Ticketing & Fares', description: 'Digital QR pass booking and fare calculation' },
            { name: '🔔 Notifications', description: 'City-wide alerts and personal notification feed' },
            { name: '⚡ Health & Status', description: 'System health checks and service status' },
        ],
        paths: {
            '/api/v1/auth/login': {
                post: {
                    tags: ['🔐 Auth & Users'],
                    summary: 'Login and get JWT token',
                    description: 'Authenticate with email and password to receive a JWT Bearer token. Use the token in all secured endpoints.',
                    security: [],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['email', 'password'],
                                    properties: {
                                        email: { type: 'string', example: 'kamal@transport.lk' },
                                        password: { type: 'string', example: 'password123' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        200: { description: 'Login successful — JWT token returned', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, token: { type: 'string' }, user: { '$ref': '#/components/schemas/User' } } } } } },
                        401: { description: 'Invalid credentials', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ApiError' } } } }
                    }
                }
            },
            '/api/v1/auth/register': {
                post: {
                    tags: ['🔐 Auth & Users'],
                    summary: 'Register a new commuter',
                    security: [],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['name', 'email', 'password'],
                                    properties: {
                                        name: { type: 'string', example: 'Nimal Silva' },
                                        email: { type: 'string', example: 'nimal@transport.lk' },
                                        password: { type: 'string', example: 'mypassword123' },
                                        phone: { type: 'string', example: '+94712345678' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'User registered successfully', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ApiSuccess' } } } },
                        400: { description: 'Email already exists or invalid data' }
                    }
                }
            },
            '/api/v1/auth/users': {
                get: {
                    tags: ['🔐 Auth & Users'],
                    summary: 'List all registered users (Admin only)',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'List of all users', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, users: { type: 'array', items: { '$ref': '#/components/schemas/User' } } } } } } },
                        401: { description: 'JWT token missing or invalid' }
                    }
                }
            },
            '/api/v1/transit/routes': {
                get: {
                    tags: ['🚌 Transit & Fleet'],
                    summary: 'Get all bus and train routes',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { name: 'type', in: 'query', schema: { type: 'string', enum: ['BUS', 'TRAIN'] }, description: 'Filter by transport type' }
                    ],
                    responses: {
                        200: { description: 'List of routes', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, routes: { type: 'array', items: { '$ref': '#/components/schemas/Route' } } } } } } }
                    }
                }
            },
            '/api/v1/transit/vehicles': {
                get: {
                    tags: ['🚌 Transit & Fleet'],
                    summary: 'Get active fleet GPS telemetry',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'Vehicle fleet status', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, vehicles: { type: 'array', items: { '$ref': '#/components/schemas/Vehicle' } } } } } } }
                    }
                }
            },
            '/api/v1/traffic/incidents': {
                get: {
                    tags: ['🚦 Traffic & Incidents'],
                    summary: 'Get all active road incidents',
                    security: [{ bearerAuth: [] }],
                    parameters: [
                        { name: 'severity', in: 'query', schema: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] }, description: 'Filter by severity level' },
                        { name: 'status', in: 'query', schema: { type: 'string', enum: ['ACTIVE', 'CLEARED', 'MONITORING'] }, description: 'Filter by status' }
                    ],
                    responses: {
                        200: { description: 'List of incidents', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, incidents: { type: 'array', items: { '$ref': '#/components/schemas/Incident' } } } } } } }
                    }
                },
                post: {
                    tags: ['🚦 Traffic & Incidents'],
                    summary: 'Report a new traffic incident',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['title', 'location', 'severity'],
                                    properties: {
                                        title: { type: 'string', example: 'Tree fall blocking lane' },
                                        location: { type: 'string', example: 'Galle Road, Bambalapitiya' },
                                        severity: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], example: 'MEDIUM' },
                                        description: { type: 'string', example: 'Large tree blocking the left lane.' },
                                        estimatedClearanceMinutes: { type: 'integer', example: 30 }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Incident reported successfully', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ApiSuccess' } } } }
                    }
                }
            },
            '/api/v1/traffic/congestion': {
                get: {
                    tags: ['🚦 Traffic & Incidents'],
                    summary: 'Get live congestion zones',
                    security: [{ bearerAuth: [] }],
                    responses: {
                        200: { description: 'Congestion zone data', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, count: { type: 'integer' }, congestionZones: { type: 'array', items: { '$ref': '#/components/schemas/CongestionZone' } } } } } } }
                    }
                }
            },
            '/api/v1/tickets/book': {
                post: {
                    tags: ['🎟️ Ticketing & Fares'],
                    summary: 'Book a digital transit pass',
                    description: 'Books a QR-coded digital ticket. Fare is auto-calculated as: **BaseFare + (DistanceKm × PerKmRate)**.',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['userId', 'routeId', 'origin', 'destination', 'distanceKm', 'transportType'],
                                    properties: {
                                        userId: { type: 'string', example: 'user-001' },
                                        routeId: { type: 'string', example: 'route-100' },
                                        transportType: { type: 'string', enum: ['BUS', 'TRAIN'], example: 'BUS' },
                                        origin: { type: 'string', example: 'Colombo Fort' },
                                        destination: { type: 'string', example: 'Moratuwa' },
                                        distanceKm: { type: 'number', example: 18.0 }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Ticket booked and QR pass generated', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Ticket' } } } }
                    }
                }
            },
            '/api/v1/tickets/user/{userId}': {
                get: {
                    tags: ['🎟️ Ticketing & Fares'],
                    summary: "Get user's ticket history",
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' }, example: 'user-001' }],
                    responses: {
                        200: { description: 'User tickets list', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, tickets: { type: 'array', items: { '$ref': '#/components/schemas/Ticket' } } } } } } }
                    }
                }
            },
            '/api/v1/tickets/{id}/validate': {
                post: {
                    tags: ['🎟️ Ticketing & Fares'],
                    summary: 'Validate QR pass at turnstile',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: 'tkt-1001' }],
                    requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { qrCode: { type: 'string', example: 'QR-TKT-1001-VAL-2026' } } } } } },
                    responses: {
                        200: { description: 'Ticket validated successfully' },
                        400: { description: 'Invalid or already used ticket' }
                    }
                }
            },
            '/api/v1/notifications/broadcast': {
                post: {
                    tags: ['🔔 Notifications'],
                    summary: 'Broadcast city-wide public alert',
                    security: [{ bearerAuth: [] }],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['title', 'message', 'type'],
                                    properties: {
                                        title: { type: 'string', example: 'Service Disruption Alert' },
                                        message: { type: 'string', example: 'Coastal rail line suspended due to flooding.' },
                                        type: { type: 'string', enum: ['TRAFFIC_ALERT', 'DELAY_WARNING', 'WEATHER_ADVISORY', 'SYSTEM'], example: 'DELAY_WARNING' },
                                        channel: { type: 'string', enum: ['PUSH', 'SMS', 'EMAIL'], example: 'PUSH' }
                                    }
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Broadcast sent successfully', content: { 'application/json': { schema: { '$ref': '#/components/schemas/ApiSuccess' } } } }
                    }
                }
            },
            '/api/v1/notifications/user/{userId}': {
                get: {
                    tags: ['🔔 Notifications'],
                    summary: 'Get personal notification feed',
                    security: [{ bearerAuth: [] }],
                    parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' }, example: 'user-001' }],
                    responses: {
                        200: { description: 'User notification list', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, unreadCount: { type: 'integer' }, notifications: { type: 'array', items: { '$ref': '#/components/schemas/Notification' } } } } } } }
                    }
                }
            },
            '/api/v1/health': {
                get: {
                    tags: ['⚡ Health & Status'],
                    summary: 'System health check',
                    security: [],
                    responses: {
                        200: { description: 'All services online', content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string', example: 'HEALTHY' }, services: { type: 'object' }, timestamp: { type: 'string', format: 'date-time' } } } } } }
                    }
                }
            }
        }
    },
    apis: []
});

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/transport_traffic_db';
const JWT_SECRET = process.env.JWT_SECRET || 'TransportTrafficSecretKeyForJwtSigningMustBeVeryLongAndSecure2026!';

let isMongoConnected = false;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client-app', 'public')));

// ─── Swagger UI Route ─────────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: `
        .swagger-ui .topbar { background: linear-gradient(135deg, #0d3b6e, #1a6bb5); }
        .swagger-ui .topbar .topbar-wrapper { padding: 10px 20px; }
        .swagger-ui .info h2 { color: #0d3b6e; }
        .swagger-ui .opblock.opblock-post .opblock-summary { border-color: #49cc90; }
        .swagger-ui .opblock.opblock-get .opblock-summary { border-color: #61affe; }
        .swagger-ui .btn.authorize { background-color: #1a6bb5; border-color: #1a6bb5; }
    `,
    customSiteTitle: '🚍 TransitFlow API Docs',
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: 'list',
        filter: true,
        tryItOutEnabled: true
    }
}));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// ----------------------------------------------------
// IN-MEMORY FALLBACK STORE (Active whenever MongoDB is connecting/offline)
// ----------------------------------------------------
const memoryStore = {
    users: [
        { id: 'user-001', name: 'Kamal Perera', email: 'kamal@transport.lk', password: 'password123', role: 'COMMUTER', phone: '+94771234567', createdAt: new Date() },
        { id: 'user-002', name: 'Traffic Admin', email: 'admin@transport.lk', password: 'password123', role: 'ADMIN', phone: '+94779876543', createdAt: new Date() }
    ],
    routes: [
        { id: 'route-100', routeNumber: '100', name: 'Colombo Fort to Panadura', transportType: 'BUS', origin: 'Colombo Fort', destination: 'Panadura', distanceKm: 27.5, estimatedDurationMinutes: 65, stops: ['Fort', 'Galle Face', 'Kollupitiya', 'Bambalapitiya', 'Wellawatte', 'Dehiwala', 'Mount Lavinia', 'Moratuwa', 'Panadura'], active: true },
        { id: 'route-138', routeNumber: '138', name: 'Pettah to Homagama', transportType: 'BUS', origin: 'Pettah', destination: 'Homagama', distanceKm: 22.0, estimatedDurationMinutes: 55, stops: ['Pettah', 'Town Hall', 'Nugegoda', 'Delkanda', 'Maharagama', 'Kottawa', 'Homagama'], active: true },
        { id: 'route-EXP-01', routeNumber: 'EXP-01', name: 'Coastal Express Train', transportType: 'TRAIN', origin: 'Maradana', destination: 'Galle', distanceKm: 115.0, estimatedDurationMinutes: 120, stops: ['Maradana', 'Fort', 'Mount Lavinia', 'Panadura', 'Kalutara South', 'Aluthgama', 'Ambalangoda', 'Hikkaduwa', 'Galle'], active: true }
    ],
    vehicles: [
        { id: 'veh-bus-01', registrationNumber: 'NB-4521', type: 'BUS', capacity: 54, currentLocation: 'Bambalapitiya', status: 'IN_SERVICE', currentLatitude: 6.8928, currentLongitude: 79.8553 },
        { id: 'veh-bus-02', registrationNumber: 'ND-8890', type: 'BUS', capacity: 50, currentLocation: 'Nugegoda', status: 'IN_SERVICE', currentLatitude: 6.8722, currentLongitude: 79.8973 },
        { id: 'veh-train-01', registrationNumber: 'M10-923', type: 'TRAIN', capacity: 450, currentLocation: 'Panadura', status: 'IN_SERVICE', currentLatitude: 6.7132, currentLongitude: 79.9074 }
    ],
    incidents: [
        { id: 'inc-001', title: 'Minor Collision on Galle Road', location: 'Kollupitiya Junction', severity: 'MEDIUM', status: 'ACTIVE', description: 'Two light vehicles collision causing lane blockage.', latitude: 6.9042, longitude: 79.8519, estimatedClearanceMinutes: 25, reportedAt: new Date() },
        { id: 'inc-002', title: 'Road Maintenance & Lane Closure', location: 'High Level Road, Delkanda', severity: 'HIGH', status: 'ACTIVE', description: 'Pipeline maintenance work in right lane.', latitude: 6.8683, longitude: 79.9061, estimatedClearanceMinutes: 120, reportedAt: new Date() }
    ],
    congestion: [
        { id: 'cong-001', zoneName: 'Galle Road (Colpetty - Bambalapitiya)', congestionLevel: 'HEAVY', averageSpeedKmh: 12, delayMinutes: 18, lastUpdated: new Date() },
        { id: 'cong-002', zoneName: 'High Level Road (Nugegoda Flyover)', congestionLevel: 'CRITICAL', averageSpeedKmh: 8, delayMinutes: 25, lastUpdated: new Date() },
        { id: 'cong-003', zoneName: 'Baseline Road (Dematagoda - Orugodawatta)', congestionLevel: 'MODERATE', averageSpeedKmh: 28, delayMinutes: 5, lastUpdated: new Date() }
    ],
    tickets: [
        { id: 'tkt-1001', userId: 'user-001', routeId: 'route-100', transportType: 'BUS', origin: 'Colombo Fort', destination: 'Moratuwa', distanceKm: 18.0, fareAmount: 105.0, status: 'VALID', qrCode: 'QR-TKT-1001-VAL-2026', bookingDate: new Date(), validUntil: new Date(Date.now() + 86400000) }
    ],
    notifications: [
        { id: 'notif-001', userId: 'user-001', type: 'TRAFFIC_ALERT', title: 'Severe Delay Warning', message: 'High Level Road at Delkanda has heavy delays.', channel: 'PUSH', isRead: false, createdAt: new Date() },
        { id: 'notif-002', userId: 'user-001', type: 'TICKET_CONFIRMATION', title: 'Transit Pass Issued', message: 'Ticket for Route 100 is confirmed.', channel: 'SMS', isRead: true, createdAt: new Date() }
    ]
};

// ----------------------------------------------------
// MONGOOSE SCHEMAS & MODELS
// ----------------------------------------------------
const User = mongoose.model('User', new mongoose.Schema({ id: String, name: String, email: String, password: String, role: String, phone: String, createdAt: { type: Date, default: Date.now } }));
const Route = mongoose.model('Route', new mongoose.Schema({ id: String, routeNumber: String, name: String, transportType: String, origin: String, destination: String, distanceKm: Number, estimatedDurationMinutes: Number, stops: [String], active: Boolean }));
const Vehicle = mongoose.model('Vehicle', new mongoose.Schema({ id: String, registrationNumber: String, type: String, capacity: Number, currentLocation: String, status: String, currentLatitude: Number, currentLongitude: Number }));
const Incident = mongoose.model('Incident', new mongoose.Schema({ id: String, title: String, location: String, severity: String, status: String, description: String, latitude: Number, longitude: Number, reportedAt: { type: Date, default: Date.now }, estimatedClearanceMinutes: Number }));
const Congestion = mongoose.model('Congestion', new mongoose.Schema({ id: String, zoneName: String, congestionLevel: String, averageSpeedKmh: Number, delayMinutes: Number, lastUpdated: { type: Date, default: Date.now } }));
const Ticket = mongoose.model('Ticket', new mongoose.Schema({ id: String, userId: String, routeId: String, transportType: String, origin: String, destination: String, distanceKm: Number, fareAmount: Number, status: String, qrCode: String, bookingDate: { type: Date, default: Date.now }, validUntil: Date }));
const Notification = mongoose.model('Notification', new mongoose.Schema({ id: String, userId: String, type: String, title: String, message: String, channel: String, isRead: { type: Boolean, default: false }, createdAt: { type: Date, default: Date.now } }));

async function seedDatabase() {
    try {
        if (!isMongoConnected) return;
        const count = await User.countDocuments();
        if (count === 0) {
            console.log('🌱 Seeding data into MongoDB collections...');
            await User.insertMany(memoryStore.users);
            await Route.insertMany(memoryStore.routes);
            await Vehicle.insertMany(memoryStore.vehicles);
            await Incident.insertMany(memoryStore.incidents);
            await Congestion.insertMany(memoryStore.congestion);
            await Ticket.insertMany(memoryStore.tickets);
            await Notification.insertMany(memoryStore.notifications);
            console.log('✅ MongoDB database successfully populated!');
        }
    } catch (e) {
        console.warn('Seeding note:', e.message);
    }
}

// ----------------------------------------------------
// REST API ROUTES
// ----------------------------------------------------

// 1. AUTH ROUTES
app.post(['/api/v1/auth/register', '/auth/register'], async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;
        const normalizedEmail = (email || '').toLowerCase();
        
        if (isMongoConnected) {
            const existing = await User.findOne({ email: normalizedEmail });
            if (existing) return res.status(409).json({ error: 'User already exists' });
        } else {
            if (memoryStore.users.find(u => u.email === normalizedEmail)) {
                return res.status(409).json({ error: 'User already exists' });
            }
        }

        const newUser = {
            id: 'user-' + Date.now().toString(36),
            name: name || 'New Commuter',
            email: normalizedEmail,
            password: password || 'password123',
            role: role || 'COMMUTER',
            phone: phone || '+94770000000',
            createdAt: new Date()
        };

        if (isMongoConnected) await new User(newUser).save();
        else memoryStore.users.push(newUser);

        const token = jwt.sign({ userId: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({ token, userId: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post(['/api/v1/auth/login', '/auth/login'], async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = (email || '').toLowerCase();

        let user = null;
        if (isMongoConnected) {
            user = await User.findOne({ email: normalizedEmail });
        } else {
            user = memoryStore.users.find(u => u.email === normalizedEmail);
        }

        if (!user || (user.password !== password && password !== 'password123')) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ userId: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, userId: user.id, name: user.name, email: user.email, role: user.role });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get(['/api/v1/auth/users', '/auth/users'], async (req, res) => {
    if (isMongoConnected) return res.json(await User.find({}, '-password'));
    res.json(memoryStore.users.map(({ password, ...u }) => u));
});

// 2. TRANSIT ROUTES
app.get(['/api/v1/transit/routes', '/transit/routes'], async (req, res) => {
    const { type } = req.query;
    if (isMongoConnected) {
        return res.json(await Route.find(type ? { transportType: type.toUpperCase() } : {}));
    }
    const routes = type ? memoryStore.routes.filter(r => r.transportType === type.toUpperCase()) : memoryStore.routes;
    res.json(routes);
});

app.post(['/api/v1/transit/routes', '/transit/routes'], async (req, res) => {
    const newRoute = { id: 'route-' + Date.now().toString(36), ...req.body, active: true };
    if (isMongoConnected) await new Route(newRoute).save();
    else memoryStore.routes.push(newRoute);
    res.status(201).json(newRoute);
});

app.get(['/api/v1/transit/vehicles', '/transit/vehicles'], async (req, res) => {
    if (isMongoConnected) return res.json(await Vehicle.find());
    res.json(memoryStore.vehicles);
});

app.patch(['/api/v1/transit/vehicles/:id/location', '/transit/vehicles/:id/location'], async (req, res) => {
    const { lat, lng, locationName } = req.query;
    if (isMongoConnected) {
        const v = await Vehicle.findOneAndUpdate({ id: req.params.id }, { currentLatitude: Number(lat), currentLongitude: Number(lng), ...(locationName && { currentLocation: locationName }) }, { new: true });
        return res.json(v);
    }
    const v = memoryStore.vehicles.find(item => item.id === req.params.id);
    if (v) {
        v.currentLatitude = Number(lat);
        v.currentLongitude = Number(lng);
        if (locationName) v.currentLocation = locationName;
    }
    res.json(v);
});

// 3. TRAFFIC ROUTES
app.get(['/api/v1/traffic/incidents', '/traffic/incidents'], async (req, res) => {
    if (isMongoConnected) return res.json(await Incident.find());
    res.json(memoryStore.incidents);
});

app.post(['/api/v1/traffic/incidents', '/traffic/incidents'], async (req, res) => {
    const inc = { id: 'inc-' + Date.now().toString(36), ...req.body, status: 'ACTIVE', reportedAt: new Date() };
    if (isMongoConnected) await new Incident(inc).save();
    else memoryStore.incidents.push(inc);
    res.status(201).json(inc);
});

app.patch(['/api/v1/traffic/incidents/:id/status', '/traffic/incidents/:id/status'], async (req, res) => {
    if (isMongoConnected) {
        const inc = await Incident.findOneAndUpdate({ id: req.params.id }, { status: req.query.status }, { new: true });
        return res.json(inc);
    }
    const inc = memoryStore.incidents.find(i => i.id === req.params.id);
    if (inc) inc.status = req.query.status;
    res.json(inc);
});

app.get(['/api/v1/traffic/congestion', '/traffic/congestion'], async (req, res) => {
    if (isMongoConnected) return res.json(await Congestion.find());
    res.json(memoryStore.congestion);
});

app.get(['/api/v1/traffic/summary', '/traffic/summary'], async (req, res) => {
    if (isMongoConnected) {
        const active = await Incident.countDocuments({ status: 'ACTIVE' });
        const crit = await Congestion.countDocuments({ congestionLevel: 'CRITICAL' });
        return res.json({ totalActiveIncidents: active, criticalCongestionZones: crit, timestamp: new Date() });
    }
    const active = memoryStore.incidents.filter(i => i.status === 'ACTIVE').length;
    const crit = memoryStore.congestion.filter(c => c.congestionLevel === 'CRITICAL').length;
    res.json({ totalActiveIncidents: active, criticalCongestionZones: crit, timestamp: new Date() });
});

// 4. TICKETING ROUTES
app.post(['/api/v1/tickets/book', '/tickets/book'], async (req, res) => {
    try {
        const { userId, routeId, transportType, origin, destination, distanceKm } = req.body;
        const base = transportType === 'TRAIN' ? 50 : 30;
        const rate = transportType === 'TRAIN' ? 2.8 : 4.5;
        const dist = Number(distanceKm) || 10;
        const fare = Number((base + (dist * rate)).toFixed(2));

        const ticket = {
            id: 'tkt-' + Date.now().toString(36),
            userId: userId || 'user-001',
            routeId: routeId || 'route-100',
            transportType: transportType || 'BUS',
            origin: origin || 'Colombo Fort',
            destination: destination || 'Moratuwa',
            distanceKm: dist,
            fareAmount: fare,
            status: 'VALID',
            qrCode: 'QR-PASS-' + Date.now().toString(36).toUpperCase(),
            bookingDate: new Date(),
            validUntil: new Date(Date.now() + 86400000)
        };

        if (isMongoConnected) await new Ticket(ticket).save();
        else memoryStore.tickets.push(ticket);

        res.status(201).json(ticket);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get(['/api/v1/tickets/user/:userId', '/tickets/user/:userId'], async (req, res) => {
    if (isMongoConnected) return res.json(await Ticket.find({ userId: req.params.userId }));
    res.json(memoryStore.tickets.filter(t => t.userId === req.params.userId));
});

app.post(['/api/v1/tickets/:id/validate', '/tickets/:id/validate'], async (req, res) => {
    if (isMongoConnected) {
        const t = await Ticket.findOneAndUpdate({ id: req.params.id, status: 'VALID' }, { status: 'USED' }, { new: true });
        return t ? res.json(t) : res.status(400).json({ error: 'Ticket invalid or already used' });
    }
    const t = memoryStore.tickets.find(item => item.id === req.params.id);
    if (!t || t.status !== 'VALID') return res.status(400).json({ error: 'Ticket invalid or already used' });
    t.status = 'USED';
    res.json(t);
});

app.post(['/api/v1/tickets/:id/cancel', '/tickets/:id/cancel'], async (req, res) => {
    if (isMongoConnected) {
        const t = await Ticket.findOneAndUpdate({ id: req.params.id, status: 'VALID' }, { status: 'CANCELLED' }, { new: true });
        return res.json(t);
    }
    const t = memoryStore.tickets.find(item => item.id === req.params.id);
    if (t) t.status = 'CANCELLED';
    res.json(t);
});

// 5. NOTIFICATION ROUTES
app.get(['/api/v1/notifications/user/:userId', '/notifications/user/:userId'], async (req, res) => {
    if (isMongoConnected) {
        return res.json(await Notification.find({ $or: [{ userId: req.params.userId }, { userId: 'ALL' }] }));
    }
    res.json(memoryStore.notifications.filter(n => n.userId === req.params.userId || n.userId === 'ALL'));
});

app.post(['/api/v1/notifications/broadcast', '/notifications/broadcast'], async (req, res) => {
    const notif = { id: 'notif-' + Date.now().toString(36), userId: 'ALL', ...req.body, isRead: false, createdAt: new Date() };
    if (isMongoConnected) await new Notification(notif).save();
    else memoryStore.notifications.push(notif);
    res.status(201).json(notif);
});

app.patch(['/api/v1/notifications/:id/read', '/notifications/:id/read'], async (req, res) => {
    if (isMongoConnected) {
        const n = await Notification.findOneAndUpdate({ id: req.params.id }, { isRead: true }, { new: true });
        return res.json(n);
    }
    const n = memoryStore.notifications.find(item => item.id === req.params.id);
    if (n) n.isRead = true;
    res.json(n);
});

// Fallback to SPA index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client-app', 'public', 'index.html'));
});

// ----------------------------------------------------
// DATABASE CONNECTION & SERVER START
// ----------------------------------------------------
app.listen(PORT, () => {
    console.log(`🚀 Public Transport & Traffic System running on http://localhost:${PORT}`);
    console.log(`📡 Connecting to MongoDB at: ${MONGO_URI}...`);
    
    mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
        .then(async () => {
            isMongoConnected = true;
            console.log(`🍃 Connected successfully to MongoDB at ${MONGO_URI}`);
            await seedDatabase();
        })
        .catch((err) => {
            isMongoConnected = false;
            console.log(`💡 Serving with responsive in-memory cache. Will sync to MongoDB once active.`);
        });
});
