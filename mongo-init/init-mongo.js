// MongoDB Initialization Script for Public Transport & Traffic Management System

// 1. Auth Service Database
db = db.getSiblingDB('auth_db');
db.users.drop();
db.users.insertMany([
  {
    "_id": "user-001",
    "name": "Kamal Perera",
    "email": "kamal@transport.lk",
    "password": "$2a$10$wT8KzQYv2E3o9Yj.Gzq0Ou9L0j3Cq0F3rM5iH2qj6tY3i0g5rN0G2", // password123
    "role": "COMMUTER",
    "phone": "+94771234567",
    "createdAt": new Date()
  },
  {
    "_id": "user-002",
    "name": "Traffic Admin",
    "email": "admin@transport.lk",
    "password": "$2a$10$wT8KzQYv2E3o9Yj.Gzq0Ou9L0j3Cq0F3rM5iH2qj6tY3i0g5rN0G2", // password123
    "role": "ADMIN",
    "phone": "+94779876543",
    "createdAt": new Date()
  }
]);

// 2. Transit Service Database
db = db.getSiblingDB('transit_db');
db.routes.drop();
db.routes.insertMany([
  {
    "_id": "route-100",
    "routeNumber": "100",
    "name": "Colombo Fort to Panadura",
    "transportType": "BUS",
    "origin": "Colombo Fort",
    "destination": "Panadura",
    "distanceKm": 27.5,
    "estimatedDurationMinutes": 65,
    "stops": ["Fort", "Galle Face", "Kollupitiya", "Bambalapitiya", "Wellawatte", "Dehiwala", "Mount Lavinia", "Moratuwa", "Panadura"],
    "active": true
  },
  {
    "_id": "route-138",
    "routeNumber": "138",
    "name": "Pettah to Maharagama / Homagama",
    "transportType": "BUS",
    "origin": "Pettah",
    "destination": "Homagama",
    "distanceKm": 22.0,
    "estimatedDurationMinutes": 55,
    "stops": ["Pettah", "Town Hall", "Nugegoda", "Delkanda", "Maharagama", "Kottawa", "Homagama"],
    "active": true
  },
  {
    "_id": "route-EXP-01",
    "routeNumber": "EXP-01",
    "name": "Coastal Express Train",
    "transportType": "TRAIN",
    "origin": "Maradana",
    "destination": "Galle",
    "distanceKm": 115.0,
    "estimatedDurationMinutes": 120,
    "stops": ["Maradana", "Fort", "Mount Lavinia", "Panadura", "Kalutara South", "Aluthgama", "Ambalangoda", "Hikkaduwa", "Galle"],
    "active": true
  }
]);

db.schedules.drop();
db.schedules.insertMany([
  {
    "_id": "sch-001",
    "routeId": "route-100",
    "departureTime": "06:30",
    "arrivalTime": "07:35",
    "frequencyMinutes": 15,
    "operatingDays": ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"],
    "vehicleId": "veh-bus-01"
  },
  {
    "_id": "sch-002",
    "routeId": "route-138",
    "departureTime": "07:00",
    "arrivalTime": "07:55",
    "frequencyMinutes": 10,
    "operatingDays": ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
    "vehicleId": "veh-bus-02"
  },
  {
    "_id": "sch-003",
    "routeId": "route-EXP-01",
    "departureTime": "06:50",
    "arrivalTime": "08:50",
    "frequencyMinutes": 60,
    "operatingDays": ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"],
    "vehicleId": "veh-train-01"
  }
]);

db.vehicles.drop();
db.vehicles.insertMany([
  {
    "_id": "veh-bus-01",
    "registrationNumber": "NB-4521",
    "type": "BUS",
    "capacity": 54,
    "currentLocation": "Bambalapitiya",
    "status": "IN_SERVICE",
    "currentLatitude": 6.8928,
    "currentLongitude": 79.8553
  },
  {
    "_id": "veh-bus-02",
    "registrationNumber": "ND-8890",
    "type": "BUS",
    "capacity": 50,
    "currentLocation": "Nugegoda",
    "status": "IN_SERVICE",
    "currentLatitude": 6.8722,
    "currentLongitude": 79.8973
  },
  {
    "_id": "veh-train-01",
    "registrationNumber": "M10-923",
    "type": "TRAIN",
    "capacity": 450,
    "currentLocation": "Panadura",
    "status": "IN_SERVICE",
    "currentLatitude": 6.7132,
    "currentLongitude": 79.9074
  }
]);

// 3. Traffic Service Database
db = db.getSiblingDB('traffic_db');
db.incidents.drop();
db.incidents.insertMany([
  {
    "_id": "inc-001",
    "title": "Minor Collision on Galle Road",
    "location": "Kollupitiya Junction",
    "severity": "MEDIUM",
    "status": "ACTIVE",
    "description": "Two light vehicles collision causing lane blockage towards Bambalapitiya.",
    "latitude": 6.9042,
    "longitude": 79.8519,
    "reportedAt": new Date(),
    "estimatedClearanceMinutes": 25
  },
  {
    "_id": "inc-002",
    "title": "Road Construction & Lane Closure",
    "location": "High Level Road, Delkanda",
    "severity": "HIGH",
    "status": "ACTIVE",
    "description": "Pipeline maintenance work. Right lane closed for 200m.",
    "latitude": 6.8683,
    "longitude": 79.9061,
    "reportedAt": new Date(),
    "estimatedClearanceMinutes": 180
  }
]);

db.congestion.drop();
db.congestion.insertMany([
  {
    "_id": "cong-001",
    "zoneName": "Galle Road (Colpetty - Bambalapitiya)",
    "congestionLevel": "HEAVY",
    "averageSpeedKmh": 12,
    "delayMinutes": 18,
    "lastUpdated": new Date()
  },
  {
    "_id": "cong-002",
    "zoneName": "High Level Road (Nugegoda Flyover)",
    "congestionLevel": "CRITICAL",
    "averageSpeedKmh": 8,
    "delayMinutes": 25,
    "lastUpdated": new Date()
  },
  {
    "_id": "cong-003",
    "zoneName": "Baseline Road (Dematagoda - Orugodawatta)",
    "congestionLevel": "MODERATE",
    "averageSpeedKmh": 28,
    "delayMinutes": 5,
    "lastUpdated": new Date()
  }
]);

// 4. Ticketing Service Database
db = db.getSiblingDB('ticketing_db');
db.fares.drop();
db.fares.insertMany([
  {
    "_id": "fare-bus-std",
    "transportType": "BUS",
    "baseFare": 30.0,
    "ratePerKm": 4.5
  },
  {
    "_id": "fare-train-std",
    "transportType": "TRAIN",
    "baseFare": 50.0,
    "ratePerKm": 2.8
  }
]);

db.tickets.drop();
db.tickets.insertMany([
  {
    "_id": "tkt-1001",
    "userId": "user-001",
    "routeId": "route-100",
    "origin": "Colombo Fort",
    "destination": "Moratuwa",
    "fareAmount": 105.0,
    "status": "VALID",
    "bookingDate": new Date(),
    "qrCode": "QR-TKT-1001-VAL-2026",
    "validUntil": new Date(Date.now() + 86400000)
  }
]);

// 5. Notification Service Database
db = db.getSiblingDB('notification_db');
db.notifications.drop();
db.notifications.insertMany([
  {
    "_id": "notif-001",
    "userId": "user-001",
    "type": "TRAFFIC_ALERT",
    "title": "Severe Delay Warning",
    "message": "High Level Road at Delkanda is experiencing heavy delays due to road works. Consider alternate route via Nawala.",
    "channel": "PUSH",
    "isRead": false,
    "createdAt": new Date()
  },
  {
    "_id": "notif-002",
    "userId": "user-001",
    "type": "TICKET_CONFIRMATION",
    "title": "Transit Pass Issued",
    "message": "Your ticket for Route 100 (Colombo Fort to Moratuwa) is confirmed. Reference: tkt-1001.",
    "channel": "SMS",
    "isRead": true,
    "createdAt": new Date()
  }
]);

print("✅ MongoDB successfully seeded for Public Transport & Traffic System!");
