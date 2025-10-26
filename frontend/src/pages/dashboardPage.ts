import { getAuthState, logout } from '../services/authService';
import { navigate } from '../router';

export function renderDashboardPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    const authState = getAuthState();

    app.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow">
            <div class="container-fluid">
                <a class="navbar-brand" href="#"><i class="bi bi-heart-pulse-fill"></i> MediBot</a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav ms-auto">
                        <li class="nav-item">
                            <a class="nav-link" href="#" onclick="window.location.reload()"><i class="bi bi-house-fill"></i> Dashboard</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="appointmentsNavLink"><i class="bi bi-calendar-check"></i> Appointments</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="chatbotNavLink"><i class="bi bi-chat-dots"></i> Chat Bot</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="profileNavLink"><i class="bi bi-person"></i> Profile</a>
                        </li>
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
                    <h2>Welcome back, ${authState.user?.full_name || 'Patient'}!</h2>
                    <p class="mb-0">MediBot is here to assist with your healthcare needs</p>
                </div>

                <div class="row g-4">
                    <div class="col-md-4">
                        <div class="feature-card">
                            <div class="icon text-center">
                                <i class="bi bi-chat-dots-fill"></i>
                            </div>
                            <h4>AI Chatbot</h4>
                            <p>Get instant answers to your health questions with our AI-powered assistant.</p>
                            <button class="btn btn-primary w-100" id="chatbotCardBtn">Start Chatting</button>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="feature-card">
                            <div class="icon text-center">
                                <i class="bi bi-calendar-check-fill"></i>
                            </div>
                            <h4>Book Appointment</h4>
                            <p>Schedule appointments with qualified doctors at your convenience.</p>
                            <button class="btn btn-primary w-100" id="appointmentsCardBtn">View Appointments</button>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="feature-card">
                            <div class="icon text-center">
                                <i class="bi bi-bell-fill"></i>
                            </div>
                            <h4>Medicine Reminders</h4>
                            <p>Never miss a dose with personalized medication reminders.</p>
                            <button class="btn btn-primary w-100" id="remindersBtn">Set Reminder</button>
                        </div>
                    </div>
                </div>

                <div class="row mt-4">
                    <div class="col-12">
                        <div class="feature-card">
                            <h4><i class="bi bi-calendar3"></i> Upcoming Appointments</h4>
                            <p class="text-muted">No upcoming appointments</p>
                            <button class="btn btn-outline-primary" id="bookAppointmentBtn">Book an Appointment</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add event listeners
    document.getElementById('chatbotNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/chatbot');
    });

    document.getElementById('chatbotCardBtn')?.addEventListener('click', () => {
        navigate('/chatbot');
    });

    document.getElementById('appointmentsNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/appointments');
    });

    document.getElementById('appointmentsCardBtn')?.addEventListener('click', () => {
        navigate('/appointments');
    });

    document.getElementById('bookAppointmentBtn')?.addEventListener('click', () => {
        navigate('/appointments');
    });

    document.getElementById('profileNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/profile');
    });

    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    document.getElementById('remindersBtn')?.addEventListener('click', () => {
        alert('Reminder feature coming soon!');
    });
}

