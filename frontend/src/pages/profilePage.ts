import { getAuthState, logout } from '../services/authService';
import { navigate } from '../router';
import api from '../services/api';

export function renderProfilePage(): void {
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
                            <a class="nav-link" href="#" id="dashboardNavLink"><i class="bi bi-house-fill"></i> Dashboard</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="appointmentsNavLink"><i class="bi bi-calendar-check"></i> Appointments</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="chatbotNavLink"><i class="bi bi-chat-dots"></i> Chat Bot</a>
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
                <div class="feature-card">
                    <h3><i class="bi bi-person-circle"></i> My Profile</h3>
                    <hr>
                    
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label class="form-label">Full Name</label>
                            <input type="text" class="form-control" id="fullName" value="${authState.user?.full_name || ''}">
                        </div>
                        <div class="col-md-6 mb-3">
                            <label class="form-label">Username</label>
                            <input type="text" class="form-control" id="username" value="${authState.user?.username || ''}" disabled>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label class="form-label">Email</label>
                            <input type="email" class="form-control" id="email" value="${authState.user?.email || ''}">
                        </div>
                        <div class="col-md-6 mb-3">
                            <label class="form-label">Phone</label>
                            <input type="tel" class="form-control" id="phone" value="${authState.user?.phone || ''}">
                        </div>
                    </div>
                    
                    ${authState.user?.date_of_birth ? `
                        <div class="mb-3">
                            <label class="form-label">Date of Birth</label>
                            <input type="date" class="form-control" id="dateOfBirth" value="${authState.user.date_of_birth}">
                        </div>
                    ` : ''}
                    
                    <div class="mt-4">
                        <button class="btn btn-primary" id="saveProfileBtn">Save Changes</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('dashboardNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/dashboard');
    });

    document.getElementById('appointmentsNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/appointments');
    });

    document.getElementById('chatbotNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/chatbot');
    });

    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    document.getElementById('saveProfileBtn')?.addEventListener('click', async () => {
        const fullName = (document.getElementById('fullName') as HTMLInputElement)?.value;
        const email = (document.getElementById('email') as HTMLInputElement)?.value;
        const phone = (document.getElementById('phone') as HTMLInputElement)?.value;

        try {
            const response = await api.put('/api/users/profile', {
                full_name: fullName,
                email: email,
                phone: phone
            });

            if (response.data) {
                // Update local storage
                const user = { ...authState.user, ...response.data.user };
                localStorage.setItem('user', JSON.stringify(user));
                
                alert('Profile updated successfully!');
                navigate('/dashboard');
            }
        } catch (error: any) {
            alert('Error updating profile: ' + (error.response?.data?.error || error.message));
        }
    });
}

