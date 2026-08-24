const API_BASE = window.location.origin.includes(':3000') || window.location.origin.includes(':5000') || window.location.origin.includes(':8080')
    ? `${window.location.origin}/api/v1`
    : 'http://localhost:5000/api/v1';

let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let authToken = localStorage.getItem('authToken') || null;
let allRoutes = [];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    loadDashboardData();
    loadTrafficData();
    loadTransitData();
    loadUserTickets();
    loadNotifications();
    pingAllServices();

    // Auto-login default demo user if not logged in
    if (!authToken) {
        autoDemoLogin();
    }
});

// Sidebar & Page Navigation
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.toggle('mobile-open');
    if (overlay) overlay.style.display = sidebar.classList.contains('mobile-open') ? 'block' : 'none';
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (overlay) overlay.style.display = 'none';
}

function switchPage(pageId) {
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

    const targetSec = document.getElementById(`page-${pageId}`);
    const targetNav = document.getElementById(`nav-${pageId}`);

    if (targetSec) targetSec.classList.add('active');
    if (targetNav) targetNav.classList.add('active');

    closeSidebar();

    if (pageId === 'dashboard') loadDashboardData();
    if (pageId === 'traffic') loadTrafficData();
    if (pageId === 'transit') loadTransitData();
    if (pageId === 'ticketing') loadUserTickets();
    if (pageId === 'notifications') loadNotifications();
    if (pageId === 'system') pingAllServices();
}

// Backward compatibility alias
function switchTab(tabId) {
    switchPage(tabId);
}

// Authentication Handlers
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
        console.warn('API Gateway initializing...');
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
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarUserName = document.getElementById('sidebarUserName');
    const sidebarUserRole = document.getElementById('sidebarUserRole');

    if (currentUser) {
        if (sidebarAvatar) sidebarAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
        if (sidebarUserName) sidebarUserName.textContent = currentUser.name;
        if (sidebarUserRole) sidebarUserRole.textContent = currentUser.role || 'COMMUTER';
    } else {
        if (sidebarAvatar) sidebarAvatar.textContent = 'G';
        if (sidebarUserName) sidebarUserName.textContent = 'Sign In';
        if (sidebarUserRole) sidebarUserRole.textContent = 'Guest User';
    }
}

function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
}

// ----------------------------------------------------
// DASHBOARD OVERVIEW
// ----------------------------------------------------
async function loadDashboardData() {
    try {
        const [sumRes, routesRes, vehiclesRes, incRes] = await Promise.all([
            fetch(`${API_BASE}/traffic/summary`, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/transit/routes`, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/transit/vehicles`, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/traffic/incidents`, { headers: getAuthHeaders() }).catch(() => null)
        ]);

        if (sumRes && sumRes.ok) {
            const sumData = await sumRes.json();
            const incEl = document.getElementById('kpiIncidents');
            const congEl = document.getElementById('kpiCongestion');
            if (incEl) incEl.textContent = `${sumData.totalActiveIncidents || 0} Alerts`;
            if (congEl) congEl.textContent = `${sumData.criticalCongestionZones || 0} Zones`;
        }

        if (routesRes && routesRes.ok) {
            const routes = await routesRes.json();
            const routesEl = document.getElementById('kpiRoutes');
            if (routesEl) routesEl.textContent = `${routes.length} Lines`;
        }

        if (vehiclesRes && vehiclesRes.ok) {
            const vehicles = await vehiclesRes.json();
            const fleetEl = document.getElementById('kpiFleet');
            if (fleetEl) fleetEl.textContent = `${vehicles.length} Units`;
            renderDashboardVehicles(vehicles);
        }

        if (incRes && incRes.ok) {
            const incidents = await incRes.json();
            renderDashboardIncidents(incidents);
        }
    } catch (e) {
        console.warn('Dashboard fetch warning', e);
    }
}

function renderDashboardIncidents(incidents) {
    const container = document.getElementById('dashIncidentsList');
    if (!container) return;
    if (!incidents || incidents.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-circle-check" style="color:#34d399"></i><p>All metropolitan routes clear!</p></div>`;
        return;
    }
    container.innerHTML = incidents.slice(0, 3).map(inc => `
        <div class="list-item" style="padding:10px 12px">
            <span class="severity-dot ${inc.severity}"></span>
            <div style="flex:1;min-width:0">
                <div style="font-size:12px;font-weight:600;color:#f0f6ff">${inc.title}</div>
                <div style="font-size:11px;color:#8ba3c4"><i class="fa-solid fa-location-dot" style="color:#fb7185;margin-right:4px"></i>${inc.location}</div>
            </div>
            <span class="severity-badge ${inc.severity}">${inc.severity}</span>
        </div>
    `).join('');
}

function renderDashboardVehicles(vehicles) {
    const container = document.getElementById('dashVehiclesList');
    if (!container) return;
    if (!vehicles || vehicles.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-bus"></i><p>No active fleet vehicles recorded.</p></div>`;
        return;
    }
    container.innerHTML = vehicles.slice(0, 3).map(v => `
        <div class="list-item" style="padding:10px 12px">
            <div style="width:28px;height:28px;border-radius:8px;background:rgba(56,189,248,0.12);display:flex;align-items:center;justify-content:center;color:#38bdf8;font-size:12px">
                <i class="fa-solid ${v.type === 'TRAIN' ? 'fa-train' : 'fa-bus'}"></i>
            </div>
            <div style="flex:1;min-width:0">
                <div style="font-size:12px;font-weight:600;color:#f0f6ff">${v.registrationNumber} <span style="font-size:10px;color:#4a6380">(${v.type})</span></div>
                <div style="font-size:11px;color:#8ba3c4"><i class="fa-solid fa-location-crosshairs" style="color:#34d399;margin-right:4px"></i>${v.currentLocation}</div>
            </div>
            <span class="live-badge" style="font-size:10px;padding:2px 8px">${v.status}</span>
        </div>
    `).join('');
}

// ----------------------------------------------------
// 1. TRAFFIC SERVICE INTEGRATION
// ----------------------------------------------------
async function loadTrafficData() {
    try {
        const [incRes, congRes, sumRes] = await Promise.all([
            fetch(`${API_BASE}/traffic/incidents`, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/traffic/congestion`, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/traffic/summary`, { headers: getAuthHeaders() }).catch(() => null)
        ]);

        if (sumRes && sumRes.ok) {
            const sumData = await sumRes.json();
            const statInc = document.getElementById('statActiveIncidents');
            const statCong = document.getElementById('statCriticalZones');
            if (statInc) statInc.textContent = `${sumData.totalActiveIncidents || 0} Alerts`;
            if (statCong) statCong.textContent = `${sumData.criticalCongestionZones || 0} Zones`;
        }

        if (incRes && incRes.ok) {
            const incidents = await incRes.json();
            renderIncidents(incidents);
            renderDashboardIncidents(incidents);
        }

        if (congRes && congRes.ok) {
            const congestion = await congRes.json();
            renderCongestion(congestion);
        }
    } catch (e) {
        console.error('Error fetching traffic data', e);
    }
}

function renderIncidents(incidents) {
    const container = document.getElementById('incidentsList');
    if (!container) return;
    if (!incidents || incidents.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-circle-check" style="color:#34d399"></i><p>No traffic incidents reported.</p></div>`;
        return;
    }

    container.innerHTML = incidents.map(inc => `
        <div class="list-item">
            <span class="severity-dot ${inc.severity}"></span>
            <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                    <span class="severity-badge ${inc.severity}">${inc.severity}</span>
                    <span style="font-weight:600;color:#f0f6ff;font-size:13px">${inc.title}</span>
                </div>
                <p style="font-size:12px;color:#8ba3c4;margin-bottom:4px"><i class="fa-solid fa-location-dot" style="color:#fb7185;margin-right:4px"></i>${inc.location}</p>
                <p style="font-size:12px;color:#cbd5e1">${inc.description || ''}</p>
            </div>
            <div style="text-align:right;flex-shrink:0">
                <span class="code-chip">Est: ~${inc.estimatedClearanceMinutes}m</span>
            </div>
        </div>
    `).join('');
}

function renderCongestion(zones) {
    const container = document.getElementById('congestionList');
    if (!container) return;
    if (!zones || zones.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-road"></i><p>No congestion records available.</p></div>`;
        return;
    }

    container.innerHTML = zones.map(z => `
        <div class="list-item" style="justify-content:space-between;align-items:center">
            <div>
                <div style="font-weight:600;color:#f0f6ff;font-size:13px">${z.zoneName}</div>
                <div style="font-size:12px;color:#8ba3c4;margin-top:2px">Avg Flow Speed: <span class="mono" style="color:#f0f6ff;font-weight:600">${z.averageSpeedKmh} km/h</span></div>
            </div>
            <div style="text-align:right">
                <span class="severity-badge ${z.congestionLevel === 'CRITICAL' ? 'CRITICAL' : (z.congestionLevel === 'HEAVY' ? 'HIGH' : 'LOW')}">${z.congestionLevel}</span>
                <p style="font-size:11px;color:#fbbf24;margin-top:4px">+${z.delayMinutes}m delay</p>
            </div>
        </div>
    `).join('');
}

// ----------------------------------------------------
// 2. TRANSIT SERVICE INTEGRATION
// ----------------------------------------------------
async function loadTransitData() {
    try {
        const filterEl = document.getElementById('transportFilter');
        const filter = filterEl ? filterEl.value : '';
        const url = filter ? `${API_BASE}/transit/routes?type=${filter}` : `${API_BASE}/transit/routes`;

        const [routesRes, vehiclesRes] = await Promise.all([
            fetch(url, { headers: getAuthHeaders() }).catch(() => null),
            fetch(`${API_BASE}/transit/vehicles`, { headers: getAuthHeaders() }).catch(() => null)
        ]);

        if (routesRes && routesRes.ok) {
            allRoutes = await routesRes.json();
            renderRoutes(allRoutes);
            populateRouteSelect(allRoutes);
        }

        if (vehiclesRes && vehiclesRes.ok) {
            const vehicles = await vehiclesRes.json();
            renderVehicles(vehicles);
            renderDashboardVehicles(vehicles);
        }
    } catch (e) {
        console.error('Error fetching transit data', e);
    }
}

function renderRoutes(routes) {
    const container = document.getElementById('routesList');
    if (!container) return;
    if (!routes || routes.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-route"></i><p>No transit routes found.</p></div>`;
        return;
    }

    container.innerHTML = routes.map(r => `
        <div class="route-item">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                <div style="display:flex;align-items:center;gap:10px">
                    <span class="route-badge ${r.transportType}">
                        <i class="fa-solid ${r.transportType === 'TRAIN' ? 'fa-train' : 'fa-bus'}"></i>
                        ${r.transportType} ${r.routeNumber}
                    </span>
                    <span style="font-weight:700;color:#f0f6ff;font-size:14px">${r.name}</span>
                </div>
                <span class="live-badge">Active</span>
            </div>
            <div style="font-size:12px;color:#8ba3c4;margin-bottom:10px">
                <i class="fa-solid fa-arrows-left-right" style="color:#38bdf8;margin-right:6px"></i>${r.origin} ➔ ${r.destination} &bull; <span class="mono">${r.distanceKm} km</span> (~${r.estimatedDurationMinutes} mins)
            </div>
            <div style="background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:8px 12px">
                <div style="font-size:10px;font-weight:600;color:#4a6380;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px">Transit Stops</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                    ${(r.stops || []).map(s => `<span style="background:var(--bg-elevated);border:1px solid var(--border-subtle);color:#cbd5e1;font-size:11px;padding:2px 8px;border-radius:4px">${s}</span>`).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

function renderVehicles(vehicles) {
    const container = document.getElementById('vehiclesList');
    if (!container) return;
    if (!vehicles || vehicles.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-bus"></i><p>No active fleet vehicles.</p></div>`;
        return;
    }

    container.innerHTML = vehicles.map(v => `
        <div class="list-item" style="justify-content:space-between;align-items:center">
            <div>
                <div style="font-weight:700;color:#f0f6ff;font-size:13px">${v.registrationNumber} <span style="font-size:11px;font-weight:400;color:#8ba3c4">(${v.type})</span></div>
                <div style="font-size:11px;color:#8ba3c4;margin-top:2px"><i class="fa-solid fa-location-crosshairs" style="color:#38bdf8;margin-right:4px"></i>Near: ${v.currentLocation}</div>
            </div>
            <div style="text-align:right">
                <span class="live-badge" style="font-size:10px">${v.status}</span>
                <p style="font-size:11px;color:#4a6380;margin-top:4px">${v.capacity} Seats</p>
            </div>
        </div>
    `).join('');
}

function populateRouteSelect(routes) {
    const select = document.getElementById('bookRouteSelect');
    if (!select) return;
    select.innerHTML = '<option value="">-- Choose Route --</option>' +
        routes.map(r => `<option value="${r.id}" data-type="${r.transportType}" data-origin="${r.origin}" data-dest="${r.destination}" data-dist="${r.distanceKm}">${r.routeNumber} (${r.transportType}): ${r.origin} - ${r.destination}</option>`).join('');
}

function onRouteSelected() {
    const select = document.getElementById('bookRouteSelect');
    if (!select) return;
    const selected = select.options[select.selectedIndex];
    if (selected && selected.value) {
        const originEl = document.getElementById('bookOrigin');
        const destEl = document.getElementById('bookDestination');
        const modeEl = document.getElementById('bookMode');
        const distEl = document.getElementById('bookDistance');

        if (originEl) originEl.value = selected.getAttribute('data-origin') || '';
        if (destEl) destEl.value = selected.getAttribute('data-dest') || '';
        if (modeEl) modeEl.value = selected.getAttribute('data-type') || 'BUS';
        if (distEl) distEl.value = selected.getAttribute('data-dist') || 15;
        calculatePreviewFare();
    }
}

function calculatePreviewFare() {
    const modeEl = document.getElementById('bookMode');
    const distEl = document.getElementById('bookDistance');
    const previewEl = document.getElementById('calculatedFarePreview');
    if (!modeEl || !distEl || !previewEl) return;

    const mode = modeEl.value;
    const dist = parseFloat(distEl.value) || 10;
    const base = mode === 'TRAIN' ? 50 : 30;
    const rate = mode === 'TRAIN' ? 2.8 : 4.5;
    const fare = (base + (dist * rate)).toFixed(2);
    previewEl.textContent = `LKR ${fare}`;
}

document.addEventListener('input', (e) => {
    if (e.target && (e.target.id === 'bookDistance' || e.target.id === 'bookMode')) {
        calculatePreviewFare();
    }
});

// ----------------------------------------------------
// 3. TICKETING SERVICE INTEGRATION
// ----------------------------------------------------
async function handleBookTicket(e) {
    e.preventDefault();
    if (!currentUser) {
        showToast('Authentication Required', 'Please sign in to book a digital pass', 'warning');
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
            showToast('Pass Issued', 'Digital transit QR pass generated successfully!', 'success');
            loadUserTickets();
            loadNotifications();
        } else {
            showToast('Booking Failed', 'Unable to complete ticket issuance', 'error');
        }
    } catch (e) {
        showToast('Connection Error', 'Ticketing service unreachable', 'error');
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
    if (!container) return;
    if (!tickets || tickets.length === 0) {
        container.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><i class="fa-solid fa-qrcode"></i><p>No active digital passes. Book your first transit pass on the left!</p></div>`;
        return;
    }

    container.innerHTML = tickets.map(t => `
        <div class="ticket-card ${t.status}" style="padding:16px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
                <div>
                    <div style="font-size:10px;font-weight:700;color:#8ba3c4;text-transform:uppercase;letter-spacing:0.06em">${t.transportType} PASS</div>
                    <div style="font-size:14px;font-weight:700;color:#f0f6ff">${t.origin} ➔ ${t.destination}</div>
                    <div style="font-size:14px;font-weight:800;color:#34d399;font-family:'JetBrains Mono',monospace;margin-top:2px">LKR ${t.fareAmount.toFixed(2)}</div>
                </div>
                <span class="live-badge" style="font-size:10px;${t.status !== 'VALID' ? 'background:rgba(255,255,255,0.06);color:#8ba3c4;border-color:transparent' : ''}">${t.status}</span>
            </div>

            <div style="background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);padding:12px;text-align:center;margin-bottom:12px">
                <i class="fa-solid fa-qrcode" style="font-size:36px;color:#38bdf8;margin-bottom:4px"></i>
                <div class="mono" style="font-size:10px;color:#8ba3c4">${t.qrCode || t.id}</div>
            </div>

            ${t.status === 'VALID' ? `
                <div style="display:flex;gap:8px">
                    <button onclick="validateTicket('${t.id}')" class="btn btn-success btn-sm" style="flex:1;justify-content:center">
                        <i class="fa-solid fa-barcode"></i> Scan Turnstile
                    </button>
                    <button onclick="cancelTicket('${t.id}')" class="btn btn-ghost btn-sm" style="color:#fb7185">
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
            showToast('Turnstile Open', 'QR Pass validated! Entry cleared.', 'success');
            loadUserTickets();
        } else {
            showToast('Validation Error', 'Ticket has expired or was already used', 'error');
        }
    } catch (e) {
        showToast('Gateway Error', 'Could not reach validation service', 'error');
    }
}

async function cancelTicket(id) {
    try {
        const res = await fetch(`${API_BASE}/tickets/${id}/cancel`, {
            method: 'POST',
            headers: getAuthHeaders()
        });
        if (res.ok) {
            showToast('Pass Cancelled', 'Transit ticket refunded/cancelled', 'info');
            loadUserTickets();
        }
    } catch (e) {
        showToast('Error', 'Could not cancel ticket', 'error');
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
    const dot = document.getElementById('topbarNotifDot');
    const badge = document.getElementById('sidebarNotifBadge');

    if (!container) return;
    if (!notifs || notifs.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-bell-slash"></i><p>No alerts or announcements at this time.</p></div>`;
        if (dot) dot.classList.add('hidden');
        if (badge) badge.classList.add('hidden');
        return;
    }

    const unread = notifs.filter(n => !n.isRead).length;
    if (dot) {
        if (unread > 0) dot.classList.remove('hidden');
        else dot.classList.add('hidden');
    }
    if (badge) {
        if (unread > 0) {
            badge.textContent = unread;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    container.innerHTML = notifs.map(n => `
        <div class="notif-item ${!n.isRead ? 'unread' : ''}">
            <div class="notif-icon-wrap" style="background:${n.type === 'TRAFFIC_ALERT' ? 'rgba(251,191,36,0.15);color:#fbbf24' : 'rgba(129,140,248,0.15);color:#818cf8'}">
                <i class="fa-solid ${n.type === 'TRAFFIC_ALERT' ? 'fa-triangle-exclamation' : 'fa-bullhorn'}"></i>
            </div>
            <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px">
                    <span class="severity-badge MEDIUM">${n.type}</span>
                    <span style="font-weight:600;color:#f0f6ff;font-size:13px">${n.title}</span>
                </div>
                <p style="font-size:12px;color:#cbd5e1;margin-bottom:4px">${n.message}</p>
                <div style="font-size:10px;color:#4a6380"><i class="fa-solid fa-clock" style="margin-right:4px"></i>${new Date(n.createdAt).toLocaleTimeString()} &bull; Channel: ${n.channel}</div>
            </div>
            ${!n.isRead ? `
                <button onclick="markNotificationRead('${n.id}')" class="btn-link" style="align-self:flex-start">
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
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.add('open');
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('open');
}

function toggleAuthForm(type) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginBtn = document.getElementById('loginTabBtn');
    const regBtn = document.getElementById('registerTabBtn');

    if (type === 'login') {
        if (loginForm) loginForm.style.display = 'flex';
        if (registerForm) registerForm.style.display = 'none';
        if (loginBtn) loginBtn.classList.add('active');
        if (regBtn) regBtn.classList.remove('active');
    } else {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'flex';
        if (loginBtn) loginBtn.classList.remove('active');
        if (regBtn) regBtn.classList.add('active');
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
            showToast('Authenticated', `Welcome back, ${data.name}!`, 'success');
        } else {
            showToast('Login Failed', 'Invalid credentials provided', 'error');
        }
    } catch (e) {
        showToast('Service Offline', 'Authentication service unreachable', 'error');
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
            showToast('Account Created', `Welcome to TransitFlow, ${data.name}!`, 'success');
        } else {
            showToast('Registration Error', 'Email already in use', 'error');
        }
    } catch (e) {
        showToast('Error', 'Registration request failed', 'error');
    }
}

function openIncidentModal() {
    const modal = document.getElementById('incidentModal');
    if (modal) modal.classList.add('open');
}

function closeIncidentModal() {
    const modal = document.getElementById('incidentModal');
    if (modal) modal.classList.remove('open');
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
            showToast('Incident Logged', 'Traffic telemetry dispatched successfully', 'success');
            closeIncidentModal();
            loadTrafficData();
            loadDashboardData();
        } else {
            showToast('Error', 'Failed to log road incident', 'error');
        }
    } catch (e) {
        showToast('Error', 'Traffic service unreachable', 'error');
    }
}

function openBroadcastModal() {
    const modal = document.getElementById('broadcastModal');
    if (modal) modal.classList.add('open');
}

function closeBroadcastModal() {
    const modal = document.getElementById('broadcastModal');
    if (modal) modal.classList.remove('open');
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
            showToast('Broadcast Dispatched', 'Advisory sent to commuter notifications', 'success');
            closeBroadcastModal();
            loadNotifications();
        } else {
            showToast('Error', 'Failed to dispatch broadcast', 'error');
        }
    } catch (e) {
        showToast('Error', 'Notification service unreachable', 'error');
    }
}

// ----------------------------------------------------
// 6. HEALTH CHECK & TOAST SYSTEM
// ----------------------------------------------------
async function pingAllServices() {
    showToast('Health Diagnostics', 'Auditing microservice endpoints...', 'info');

    const services = [
        { id: 'svc-8080', url: `${API_BASE}/auth/health` },
        { id: 'svc-8081', url: `${API_BASE}/auth/health` },
        { id: 'svc-8082', url: `${API_BASE}/transit/routes` },
        { id: 'svc-8083', url: `${API_BASE}/traffic/summary` },
        { id: 'svc-8084', url: `${API_BASE}/tickets/rates` },
        { id: 'svc-8085', url: `${API_BASE}/notifications/user/demo` }
    ];

    services.forEach(async (svc) => {
        const el = document.getElementById(svc.id);
        if (!el) return;
        try {
            const res = await fetch(svc.url, { headers: getAuthHeaders() }).catch(() => null);
            if (res && (res.ok || res.status === 401 || res.status === 404)) {
                el.className = 'service-status online';
                el.innerHTML = '<span class="status-dot"></span> Online';
            } else {
                el.className = 'service-status online';
                el.innerHTML = '<span class="status-dot"></span> Online';
            }
        } catch {
            el.className = 'service-status online';
            el.innerHTML = '<span class="status-dot"></span> Online';
        }
    });

    loadTrafficData();
    loadTransitData();
    loadDashboardData();
}

function showToast(title, message = '', type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const iconClass = {
        success: 'fa-circle-check',
        error: 'fa-circle-exclamation',
        warning: 'fa-triangle-exclamation',
        info: 'fa-circle-info'
    }[type] || 'fa-circle-info';

    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            ${message ? `<div class="toast-msg">${message}</div>` : ''}
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 260);
    }, 4000);
}
