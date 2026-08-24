const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

process.env.MONGOMS_DOWNLOAD_DIR = 'D:\\mongodb_cache';

async function start() {
    console.log('🔄 Starting Fast MongoDB Server on 127.0.0.1:27017...');

    const mongod = await MongoMemoryServer.create({
        instance: {
            port: 27017,
            ip: '0.0.0.0',
            dbName: 'auth_db',
            dbPath: 'D:\\mongodb_data'
        },
        binary: {
            version: '4.0.28',
            downloadDir: 'D:\\mongodb_cache'
        }
    });

    console.log(`\n======================================================`);
    console.log(`✅ MongoDB Server is LIVE on: mongodb://127.0.0.1:27017`);
    console.log(`📊 Connect MongoDB Compass to:`);
    console.log(`   mongodb://127.0.0.1:27017/`);
    console.log(`======================================================\n`);

    // Seed default records into databases
    try {
        const authConn = await mongoose.createConnection('mongodb://127.0.0.1:27017/auth_db').asPromise();
        await authConn.collection('users').deleteMany({});
        await authConn.collection('users').insertMany([
            { email: 'kamal@transport.lk', passwordHash: 'password123', name: 'Kamal Perera', role: 'COMMUTER', phone: '+94771234567', createdAt: new Date() },
            { email: 'admin@transport.lk', passwordHash: 'password123', name: 'Nimal Silva (Admin)', role: 'ADMIN', phone: '+94719876543', createdAt: new Date() }
        ]);
        console.log('🌱 Seeded [auth_db] users collection');

        const transitConn = await mongoose.createConnection('mongodb://127.0.0.1:27017/transit_db').asPromise();
        await transitConn.collection('routes').deleteMany({});
        await transitConn.collection('routes').insertMany([
            { routeNumber: '100', name: 'Colombo - Panadura Express', transportType: 'BUS', origin: 'Pettah', destination: 'Panadura', stops: ['Pettah', 'Galle Face', 'Kollupitiya', 'Bambalapitiya', 'Wellawatte', 'Ratmalana', 'Moratuwa', 'Panadura'], distanceKm: 28.5, estimatedDurationMinutes: 55, active: true },
            { routeNumber: '138', name: 'Pettah - Homagama Route', transportType: 'BUS', origin: 'Pettah', destination: 'Homagama', stops: ['Pettah', 'Town Hall', 'Borella', 'Nugegoda', 'Maharagama', 'Kottawa', 'Homagama'], distanceKm: 22.0, estimatedDurationMinutes: 48, active: true },
            { routeNumber: 'KV-01', name: 'Kelani Valley Commuter Line', transportType: 'TRAIN', origin: 'Fort', destination: 'Avissawella', stops: ['Fort', 'Maradana', 'Cotta Road', 'Nugegoda', 'Maharagama', 'Homagama', 'Avissawella'], distanceKm: 58.0, estimatedDurationMinutes: 90, active: true }
        ]);
        await transitConn.collection('vehicles').deleteMany({});
        await transitConn.collection('vehicles').insertMany([
            { registrationNumber: 'NC-4521', routeId: 'route-100', type: 'BUS', capacity: 54, status: 'IN_SERVICE', currentLocation: 'Bambalapitiya Junction', lastGpsPing: new Date() },
            { registrationNumber: 'NB-8890', routeId: 'route-138', type: 'BUS', capacity: 48, status: 'IN_SERVICE', currentLocation: 'Nugegoda Flyover', lastGpsPing: new Date() },
            { registrationNumber: 'M4-752', routeId: 'route-kv01', type: 'TRAIN', capacity: 320, status: 'IN_SERVICE', currentLocation: 'Maradana Yard', lastGpsPing: new Date() }
        ]);
        console.log('🌱 Seeded [transit_db] routes & vehicles collections');

        const trafficConn = await mongoose.createConnection('mongodb://127.0.0.1:27017/traffic_db').asPromise();
        await trafficConn.collection('traffic_incidents').deleteMany({});
        await trafficConn.collection('traffic_incidents').insertMany([
            { title: 'Tree Fall causing 1-lane Blockage', location: 'Galle Road, Bambalapitiya', severity: 'MEDIUM', status: 'ACTIVE', description: 'Road crew clearing fallen branch.', estimatedClearanceMinutes: 25, reportedAt: new Date() },
            { title: 'Bus Mechanical Breakdown', location: 'High Level Road, Nugegoda', severity: 'HIGH', status: 'ACTIVE', description: 'Heavy tailback towards Town Hall.', estimatedClearanceMinutes: 45, reportedAt: new Date() }
        ]);
        await trafficConn.collection('congestion_zones').deleteMany({});
        await trafficConn.collection('congestion_zones').insertMany([
            { zoneName: 'Borella Junction', congestionLevel: 'CRITICAL', averageSpeedKmh: 8.5, delayMinutes: 25, lastUpdated: new Date() },
            { zoneName: 'Town Hall Circle', congestionLevel: 'HEAVY', averageSpeedKmh: 14.2, delayMinutes: 15, lastUpdated: new Date() },
            { zoneName: 'Galle Road (Colpetty)', congestionLevel: 'MODERATE', averageSpeedKmh: 28.0, delayMinutes: 6, lastUpdated: new Date() }
        ]);
        console.log('🌱 Seeded [traffic_db] incidents & congestion collections');

        const ticketConn = await mongoose.createConnection('mongodb://127.0.0.1:27017/ticketing_db').asPromise();
        await ticketConn.collection('fare_rates').deleteMany({});
        await ticketConn.collection('fare_rates').insertMany([
            { transportType: 'BUS', baseFare: 30.0, perKmRate: 4.5, currency: 'LKR' },
            { transportType: 'TRAIN', baseFare: 50.0, perKmRate: 2.8, currency: 'LKR' }
        ]);
        console.log('🌱 Seeded [ticketing_db] fare rates');

        const notifConn = await mongoose.createConnection('mongodb://127.0.0.1:27017/notification_db').asPromise();
        await notifConn.collection('notifications').deleteMany({});
        await notifConn.collection('notifications').insertMany([
            { title: 'Weather Advisory: Heavy Rain Warning', message: 'Monsoon showers in Colombo area. Expect slower commute speeds on main arterial corridors.', type: 'WEATHER_ADVISORY', channel: 'PUSH', createdAt: new Date() }
        ]);
        console.log('🌱 Seeded [notification_db] advisories');

        console.log('\n🚀 ALL 5 DATABASES ARE SEEDED AND LIVE FOR MONGODB COMPASS!\n');
    } catch (e) {
        console.warn('Seeding note:', e.message);
    }
}

start().catch(err => {
    console.error('Failed to start MongoDB Server:', err);
});
