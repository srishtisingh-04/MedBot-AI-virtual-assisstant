import { getAuthState, logout } from '../services/authService';
import { getDoctorAnalytics } from '../services/doctorService';

export function renderDoctorDashboardPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    const authState = getAuthState();

    app.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow">
            <div class="container-fluid">
                <a class="navbar-brand" href="#"><i class="bi bi-heart-pulse-fill"></i> MediBot - Doctor Portal</a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav ms-auto">
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="logoutLink"><i class="bi bi-box-arrow-right"></i> Logout</a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>

        <div class="dashboard-container">
            <div class="content-container">
                <div class="welcome-card">
                    <h2>Welcome, Dr. ${authState.user?.full_name || 'Doctor'}!</h2>
                    <p class="mb-0">Manage your appointments and patient interactions</p>
                </div>

                <div class="row g-4" id="analyticsContainer">
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-number" id="totalAppointments">-</div>
                            <div class="stats-label">Total Appointments</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-number" id="pendingAppointments">-</div>
                            <div class="stats-label">Pending</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-number" id="completedAppointments">-</div>
                            <div class="stats-label">Completed</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stats-card">
                            <div class="stats-number" id="recentChats">-</div>
                            <div class="stats-label">Recent Chats</div>
                        </div>
                    </div>
                </div>

                <div class="row mt-4">
                    <div class="col-12">
                        <div class="feature-card">
                            <h4><i class="bi bi-chat-left-text"></i> Recent Patient Queries</h4>
                            <div id="recentChatsList">
                                <p class="text-muted">Loading...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Load analytics
    loadAnalytics();

    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
}

async function loadAnalytics(): Promise<void> {
    try {
        const analytics = await getDoctorAnalytics();
        
        document.getElementById('totalAppointments')!.textContent = analytics.total_appointments.toString();
        document.getElementById('pendingAppointments')!.textContent = analytics.pending_appointments.toString();
        document.getElementById('completedAppointments')!.textContent = analytics.completed_appointments.toString();
        document.getElementById('recentChats')!.textContent = analytics.recent_chats.length.toString();

        const chatsList = document.getElementById('recentChatsList');
        if (analytics.recent_chats && analytics.recent_chats.length > 0) {
            chatsList!.innerHTML = analytics.recent_chats.map((chat: any) => `
                <div class="appointment-card">
                    <p><strong>Query:</strong> ${chat.message}</p>
                    <p><strong>Response:</strong> ${chat.response}</p>
                    <small class="text-muted">${new Date(chat.created_at).toLocaleString()}</small>
                </div>
            `).join('');
        } else {
            chatsList!.innerHTML = '<p class="text-muted">No recent chats</p>';
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

