const API_BASE = window.location.origin.includes(':3000') || window.location.origin.includes(':5000') || window.location.origin.includes(':8080')
    ? `${window.location.origin}/api/v1`
    : 'http://localhost:5000/api/v1';

let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let authToken = localStorage.getItem('authToken') || null;
let allRoutes = [];

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    loadTrafficData();
    loadTransitData();
    loadUserTickets();
    loadNotifications();

    // Auto-login default demo user if not logged in
    if (!authToken) {
        autoDemoLogin();
    }
});

async function autoDemoLogin() {
    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'kamal@transport.lk', password: 'password123' })
        });
        if (res.ok) {
            const data = await res.json();
            setAuthData(data);
        }
    } catch (e) {
        console.warn('API Gateway offline or initializing...');
    }
}

function setAuthData(data) {
    authToken = data.token;
    currentUser = {
        userId: data.userId,
        name: data.name,
        email: data.email,
        role: data.role
    };
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateAuthUI();
    loadUserTickets();
    loadNotifications();
}

function updateAuthUI() {
    const badge = document.getElementById('authStatusBadge');
    const nameDisplay = document.getElementById('userNameDisplay');
    const roleBadge = document.getElementById('userRoleBadge');
    const authBtnText = document.getElementById('authBtnText');

    if (currentUser) {
        badge.classList.remove('hidden');
        badge.classList.add('flex');
        nameDisplay.textContent = currentUser.name;
        roleBadge.textContent = currentUser.role;
        authBtnText.textContent = 'Switch / Logout';
    } else {
        badge.classList.add('hidden');
        badge.classList.remove('flex');
        authBtnText.textContent = 'Login / Register';
    }
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));

    const activeBtn = document.getElementById(`tab-${tabId}`);
    const activeSec = document.getElementById(`section-${tabId}`);
    if (activeBtn) activeBtn.classList.add('active');
    if (activeSec) activeSec.classList.remove('hidden');

    if (tabId === 'traffic') loadTrafficData();
    if (tabId === 'transit') loadTransitData();
    if (tabId === 'ticketing') loadUserTickets();
    if (tabId === 'notifications') loadNotifications();
}

function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
}

// ----------------------------------------------------
// 1. TRAFFIC SERVICE INTEGRATION
// ----------------------------------------------------
async function loadTrafficData() {
    try {
        const [incRes, congRes, sumRes] = await Promise.all([
            fetch(`${API_BASE}/traffic/incidents`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE}/traffic/congestion`, { headers: getAuthHeaders() }),
            fetch(`${API_BASE}/traffic/summary`, { headers: getAuthHeaders() })
        ]);

        if (sumRes.ok) {
            const sumData = await sumRes.json();
            document.getElementById('statActiveIncidents').textContent = sumData.totalActiveIncidents || '0';
            document.getElementById('statCriticalZones').textContent = sumData.criticalCongestionZones || '0';
        }

        if (incRes.ok) {
            const incidents = await incRes.json();
            renderIncidents(incidents);
        }

        if (congRes.ok) {
            const congestion = await congRes.json();
            renderCongestion(congestion);
        }
    } catch (e) {
        console.error('Error fetching traffic data', e);
    }
}

function renderIncidents(incidents) {
    const container = document.getElementById('incidentsList');
    if (!incidents || incidents.length === 0) {
        container.innerHTML = `<div class="text-center py-6 text-slate-500">No active traffic incidents reported.</div>`;
        return;
    }

    container.innerHTML = incidents.map(inc => {
        const severityColor = {
            CRITICAL: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
            HIGH: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
            MEDIUM: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            LOW: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
        }[inc.severity] || 'bg-slate-800 text-slate-300';

        return `
            <div class="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3.5 flex justify-between items-start">
                <div class="space-y-1">
                    <div class="flex items-center space-x-2">
                        <span class="text-xs px-2 py-0.5 rounded-full border font-bold ${severityColor}">${inc.severity}</span>
                        <h4 class="text-sm font-semibold text-slate-200">${inc.title}</h4>
                    </div>
                    <p class="text-xs text-slate-400"><i class="fa-solid fa-location-dot text-rose-400 mr-1"></i> ${inc.location}</p>
                    <p class="text-xs text-slate-300">${inc.description || ''}</p>
                </div>
                <div class="text-right">
                    <span class="text-[10px] bg-slate-700 text-slate-300 px-2 py-1 rounded font-mono">Est: ~${inc.estimatedClearanceMinutes}m</span>
                </div>
            </div>
        `;
    }).join('');
}

function renderCongestion(zones) {
    const container = document.getElementById('congestionList');
    if (!zones || zones.length === 0) {
        container.innerHTML = `<div class="text-center py-6 text-slate-500">No congestion records.</div>`;
        return;
    }

    container.innerHTML = zones.map(z => {
        const levelBadge = {
            CRITICAL: 'bg-rose-600 text-white',
            HEAVY: 'bg-amber-600 text-white',
            MODERATE: 'bg-sky-600 text-white',
            LOW: 'bg-emerald-600 text-white'
        }[z.congestionLevel] || 'bg-slate-600 text-white';

        return `
            <div class="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3.5 flex justify-between items-center">
                <div>
                    <h4 class="text-sm font-semibold text-slate-200">${z.zoneName}</h4>
                    <p class="text-xs text-slate-400 mt-0.5">Avg Speed: <span class="font-bold text-slate-200">${z.averageSpeedKmh} km/h</span></p>
                </div>
                <div class="text-right space-y-1">
                    <span class="text-xs px-2.5 py-1 rounded-md font-bold ${levelBadge}">${z.congestionLevel}</span>
                    <p class="text-[11px] text-amber-400">+${z.delayMinutes}m delay</p>
                </div>
            </div>
        `;
    }).join('');
}

// ----------------------------------------------------
// 2. TRANSIT SERVICE INTEGRATION
// ----------------------------------------------------
async function loadTransitData() {
    try {
        const filter = document.getElementById('transportFilter').value;
        const url = filter ? `${API_BASE}/transit/routes?type=${filter}` : `${API_BASE}/transit/routes`;
        
        const [routesRes, vehiclesRes] = await Promise.all([
            fetch(url, { headers: getAuthHeaders() }),
            fetch(`${API_BASE}/transit/vehicles`, { headers: getAuthHeaders() })
        ]);

        if (routesRes.ok) {
            allRoutes = await routesRes.json();
            renderRoutes(allRoutes);
            populateRouteSelect(allRoutes);
        }

        if (vehiclesRes.ok) {
            const vehicles = await vehiclesRes.json();
            renderVehicles(vehicles);
        }
    } catch (e) {
        console.error('Error fetching transit data', e);
    }
}

function renderRoutes(routes) {
    const container = document.getElementById('routesList');
    if (!routes || routes.length === 0) {
        container.innerHTML = `<div class="text-center py-6 text-slate-500">No transit routes found.</div>`;
        return;
    }

    container.innerHTML = routes.map(r => `
        <div class="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 space-y-3">
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3">
                    <span class="w-9 h-9 rounded-lg ${r.transportType === 'TRAIN' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-sky-500/20 text-sky-400'} flex items-center justify-center font-bold text-sm">
                        <i class="fa-solid ${r.transportType === 'TRAIN' ? 'fa-train' : 'fa-bus'}"></i>
                    </span>
                    <div>
                        <h4 class="text-sm font-bold text-white">${r.routeNumber} - ${r.name}</h4>
                        <p class="text-xs text-slate-400">${r.origin} ➔ ${r.destination} (${r.distanceKm} km, ~${r.estimatedDurationMinutes} mins)</p>
                    </div>
                </div>
                <span class="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-full font-semibold">Active</span>
            </div>
            <div class="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                <p class="text-[11px] text-slate-400 font-semibold mb-1">STOPS ALONG ROUTE:</p>
                <div class="flex flex-wrap gap-1.5">
                    ${(r.stops || []).map(s => `<span class="bg-slate-800 text-slate-300 text-[11px] px-2 py-0.5 rounded">${s}</span>`).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

function renderVehicles(vehicles) {
    const container = document.getElementById('vehiclesList');
    if (!vehicles || vehicles.length === 0) {
        container.innerHTML = `<div class="text-center py-6 text-slate-500">No active fleet vehicles.</div>`;
        return;
    }

    container.innerHTML = vehicles.map(v => `
        <div class="bg-slate-800/60 border border-slate-700/60 rounded-lg p-3 flex justify-between items-center">
            <div>
                <p class="text-sm font-bold text-slate-200">${v.registrationNumber} <span class="text-xs font-normal text-slate-400">(${v.type})</span></p>
                <p class="text-xs text-slate-400"><i class="fa-solid fa-location-crosshairs text-sky-400 mr-1"></i> Near: ${v.currentLocation}</p>
            </div>
            <div class="text-right">
                <span class="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-bold">${v.status}</span>
                <p class="text-[11px] text-slate-400 mt-1">${v.capacity} Seats</p>
            </div>
        </div>
    `).join('');
}

function populateRouteSelect(routes) {
    const select = document.getElementById('bookRouteSelect');
    select.innerHTML = '<option value="">-- Choose Route --</option>' +
        routes.map(r => `<option value="${r.id}" data-type="${r.transportType}" data-origin="${r.origin}" data-dest="${r.destination}" data-dist="${r.distanceKm}">${r.routeNumber} (${r.transportType}): ${r.origin} - ${r.destination}</option>`).join('');
}

function onRouteSelected() {
    const select = document.getElementById('bookRouteSelect');
    const selected = select.options[select.selectedIndex];
    if (selected.value) {
        document.getElementById('bookOrigin').value = selected.getAttribute('data-origin') || '';
        document.getElementById('bookDestination').value = selected.getAttribute('data-dest') || '';
        document.getElementById('bookMode').value = selected.getAttribute('data-type') || 'BUS';
        document.getElementById('bookDistance').value = selected.getAttribute('data-dist') || 15;
        calculatePreviewFare();
    }
}

function calculatePreviewFare() {
    const mode = document.getElementById('bookMode').value;
    const dist = parseFloat(document.getElementById('bookDistance').value) || 10;
    const base = mode === 'TRAIN' ? 50 : 30;
    const rate = mode === 'TRAIN' ? 2.8 : 4.5;
    const fare = (base + (dist * rate)).toFixed(2);
    document.getElementById('calculatedFarePreview').textContent = `LKR ${fare}`;
}

document.getElementById('bookDistance')?.addEventListener('input', calculatePreviewFare);
document.getElementById('bookMode')?.addEventListener('change', calculatePreviewFare);

// ----------------------------------------------------
// 3. TICKETING SERVICE INTEGRATION
// ----------------------------------------------------
async function handleBookTicket(e) {
    e.preventDefault();
    if (!currentUser) {
        showToast('Please sign in to book a ticket', 'error');
        openAuthModal();
        return;
    }

    const payload = {
        userId: currentUser.userId,
        routeId: document.getElementById('bookRouteSelect').value || 'route-custom',
        transportType: document.getElementById('bookMode').value,
        origin: document.getElementById('bookOrigin').value,
        destination: document.getElementById('bookDestination').value,
        distanceKm: parseFloat(document.getElementById('bookDistance').value)
    };

    try {
        const res = await fetch(`${API_BASE}/tickets/book`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            const ticket = await res.json();
            showToast('✅ Ticket booked successfully!', 'success');
            loadUserTickets();
            loadNotifications();
        } else {
            showToast('Failed to book ticket', 'error');
        }
    } catch (e) {
        showToast('Error connecting to Ticketing microservice', 'error');
    }
}

async function loadUserTickets() {
    if (!currentUser) return;
    try {
        const res = await fetch(`${API_BASE}/tickets/user/${currentUser.userId}`, {
            headers: getAuthHeaders()
        });
        if (res.ok) {
            const tickets = await res.json();
            renderTickets(tickets);
        }
    } catch (e) {
        console.error('Error loading tickets', e);
    }
}

function renderTickets(tickets) {
    const container = document.getElementById('ticketsContainer');
    if (!tickets || tickets.length === 0) {
        container.innerHTML = `<div class="col-span-2 text-center py-8 text-slate-500">No tickets found. Book your first transit pass above!</div>`;
        return;
    }

    container.innerHTML = tickets.map(t => `
        <div class="ticket-card ${t.status} p-4 rounded-xl space-y-3 shadow-md">
            <div class="flex justify-between items-start">
                <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${t.transportType} PASS</span>
                    <h4 class="text-sm font-bold text-white">${t.origin} ➔ ${t.destination}</h4>
                    <p class="text-xs text-emerald-400 font-bold mt-0.5">LKR ${t.fareAmount.toFixed(2)}</p>
                </div>
                <span class="text-xs px-2 py-0.5 rounded font-bold ${t.status === 'VALID' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}">${t.status}</span>
            </div>

            <div class="bg-slate-950/80 p-2.5 rounded-lg text-center border border-slate-800">
                <i class="fa-solid fa-qrcode text-3xl text-sky-400 mb-1"></i>
                <p class="font-mono text-[10px] text-slate-400">${t.qrCode || t.id}</p>
            </div>

            ${t.status === 'VALID' ? `
                <div class="flex space-x-2 pt-1">
                    <button onclick="validateTicket('${t.id}')" class="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-1.5 rounded transition">
                        Scan at Turnstile
                    </button>
                    <button onclick="cancelTicket('${t.id}')" class="bg-rose-900/60 hover:bg-rose-800 text-rose-200 text-xs px-3 py-1.5 rounded transition">
                        Cancel
                    </button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

async function validateTicket(id) {
    try {
        const res = await fetch(`${API_BASE}/tickets/${id}/validate`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        if (res.ok) {
            showToast('🎟️ Ticket verified! Gate opened.', 'success');
            loadUserTickets();
        } else {
            showToast('Ticket validation failed', 'error');
        }
    } catch (e) {
        showToast('Error validating ticket', 'error');
    }
}

async function cancelTicket(id) {
    try {
        const res = await fetch(`${API_BASE}/tickets/${id}/cancel`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        if (res.ok) {
            showToast('Ticket cancelled', 'info');
            loadUserTickets();
        }
    } catch (e) {
        showToast('Error cancelling ticket', 'error');
    }
}

// ----------------------------------------------------
// 4. NOTIFICATION SERVICE INTEGRATION
// ----------------------------------------------------
async function loadNotifications() {
    if (!currentUser) return;
    try {
        const res = await fetch(`${API_BASE}/notifications/user/${currentUser.userId}`, {
            headers: getAuthHeaders()
        });
        if (res.ok) {
            const notifs = await res.json();
            renderNotifications(notifs);
        }
    } catch (e) {
        console.error('Error fetching notifications', e);
    }
}

function renderNotifications(notifs) {
    const container = document.getElementById('notificationsFeed');
    const badge = document.getElementById('unreadNotifCount');

    if (!notifs || notifs.length === 0) {
        container.innerHTML = `<div class="text-center py-8 text-slate-500">No alerts or notifications at this time.</div>`;
        badge.classList.add('hidden');
        return;
    }

    const unreadCount = notifs.filter(n => !n.isRead).length;
    if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }

    container.innerHTML = notifs.map(n => `
        <div class="p-4 rounded-xl border ${n.isRead ? 'bg-slate-800/40 border-slate-700/40' : 'bg-indigo-950/30 border-indigo-500/30'} flex justify-between items-start">
            <div class="space-y-1">
                <div class="flex items-center space-x-2">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">${n.type}</span>
                    <h4 class="text-sm font-semibold text-white">${n.title}</h4>
                </div>
                <p class="text-xs text-slate-300">${n.message}</p>
                <p class="text-[10px] text-slate-500">Channel: ${n.channel} • ${new Date(n.createdAt).toLocaleTimeString()}</p>
            </div>
            ${!n.isRead ? `
                <button onclick="markNotificationRead('${n.id}')" class="text-xs text-sky-400 hover:text-sky-300 font-medium">
                    Mark Read
                </button>
            ` : ''}
        </div>
    `).join('');
}

async function markNotificationRead(id) {
    try {
        await fetch(`${API_BASE}/notifications/${id}/read`, {
            method: 'PATCH',
            headers: getAuthHeaders()
        });
        loadNotifications();
    } catch (e) {
        console.error(e);
    }
}

// ----------------------------------------------------
// 5. MODAL HANDLERS & FORMS
// ----------------------------------------------------
function openAuthModal() {
    document.getElementById('authModal').classList.remove('hidden');
    document.getElementById('authModal').classList.add('flex');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
    document.getElementById('authModal').classList.remove('flex');
}

function toggleAuthForm(type) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginBtn = document.getElementById('loginTabBtn');
    const regBtn = document.getElementById('registerTabBtn');

    if (type === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        loginBtn.className = 'flex-1 text-center py-2 font-bold text-sky-400 border-b-2 border-sky-400';
        regBtn.className = 'flex-1 text-center py-2 font-bold text-slate-400 border-b-2 border-transparent';
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        loginBtn.className = 'flex-1 text-center py-2 font-bold text-slate-400 border-b-2 border-transparent';
        regBtn.className = 'flex-1 text-center py-2 font-bold text-sky-400 border-b-2 border-sky-400';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        if (res.ok) {
            const data = await res.json();
            setAuthData(data);
            closeAuthModal();
            showToast(`Welcome back, ${data.name}!`, 'success');
        } else {
            showToast('Invalid credentials', 'error');
        }
    } catch (e) {
        showToast('Login request failed', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const payload = {
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        password: document.getElementById('regPassword').value,
        phone: document.getElementById('regPhone').value
    };

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            const data = await res.json();
            setAuthData(data);
            closeAuthModal();
            showToast(`Account created! Welcome, ${data.name}`, 'success');
        } else {
            showToast('Registration failed or email exists', 'error');
        }
    } catch (e) {
        showToast('Registration failed', 'error');
    }
}

function openIncidentModal() {
    document.getElementById('incidentModal').classList.remove('hidden');
    document.getElementById('incidentModal').classList.add('flex');
}

function closeIncidentModal() {
    document.getElementById('incidentModal').classList.add('hidden');
    document.getElementById('incidentModal').classList.remove('flex');
}

async function handleCreateIncident(e) {
    e.preventDefault();
    const payload = {
        title: document.getElementById('incTitle').value,
        location: document.getElementById('incLocation').value,
        severity: document.getElementById('incSeverity').value,
        status: 'ACTIVE',
        description: document.getElementById('incDesc').value,
        estimatedClearanceMinutes: parseInt(document.getElementById('incDuration').value) || 30
    };

    try {
        const res = await fetch(`${API_BASE}/traffic/incidents`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            showToast('Incident reported successfully!', 'success');
            closeIncidentModal();
            loadTrafficData();
        }
    } catch (e) {
        showToast('Failed to report incident', 'error');
    }
}

function openBroadcastModal() {
    document.getElementById('broadcastModal').classList.remove('hidden');
    document.getElementById('broadcastModal').classList.add('flex');
}

function closeBroadcastModal() {
    document.getElementById('broadcastModal').classList.add('hidden');
    document.getElementById('broadcastModal').classList.remove('flex');
}

async function handleBroadcastAlert(e) {
    e.preventDefault();
    const payload = {
        title: document.getElementById('bcastTitle').value,
        type: document.getElementById('bcastType').value,
        message: document.getElementById('bcastMessage').value,
        channel: 'PUSH'
    };

    try {
        const res = await fetch(`${API_BASE}/notifications/broadcast`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            showToast('Broadcast advisory dispatched!', 'success');
            closeBroadcastModal();
            loadNotifications();
        }
    } catch (e) {
        showToast('Failed to broadcast alert', 'error');
    }
}

function pingAllServices() {
    showToast('Pinging all microservices via API Gateway...', 'info');
    loadTrafficData();
    loadTransitData();
    loadUserTickets();
    loadNotifications();
}

function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    const color = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-rose-600' : 'bg-sky-600');
    toast.className = `${color} text-white px-4 py-2.5 rounded-lg shadow-xl text-sm font-semibold flex items-center space-x-2 transition-all transform duration-300`;
    toast.innerHTML = `<span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
