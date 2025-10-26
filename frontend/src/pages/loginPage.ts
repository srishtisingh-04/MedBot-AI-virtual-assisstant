import { loginUser, loginDoctor } from '../services/authService';
import { navigate } from '../router';

export function renderLoginPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <i class="bi bi-heart-pulse-fill" style="font-size: 3rem; color: #667eea;"></i>
                    <h1>MediBot</h1>
                    <p>Your Virtual Healthcare Assistant</p>
                </div>
                
                <div class="mb-3">
                    <div class="btn-group w-100" role="group">
                        <button type="button" class="btn btn-outline-primary active" id="patientBtn">Patient</button>
                        <button type="button" class="btn btn-outline-primary" id="doctorBtn">Doctor</button>
                    </div>
                </div>
                
                <form id="loginForm">
                    <div class="mb-3">
                        <label for="username" class="form-label">Username</label>
                        <input type="text" class="form-control" id="username" required>
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label">Password</label>
                        <input type="password" class="form-control" id="password" required>
                    </div>
                    <div class="mb-3">
                        <button type="submit" class="btn btn-primary">Login</button>
                    </div>
                </form>
                
                <div class="text-center">
                    <p class="text-muted mb-0">Don't have an account? <a href="#" id="registerLink">Register</a></p>
                </div>
                
                <div class="alert alert-danger mt-3" id="errorAlert" style="display: none;"></div>
            </div>
        </div>
    `;

    let userType = 'patient';
    const patientBtn = document.getElementById('patientBtn');
    const doctorBtn = document.getElementById('doctorBtn');
    const loginForm = document.getElementById('loginForm') as HTMLFormElement;
    const errorAlert = document.getElementById('errorAlert');

    patientBtn?.addEventListener('click', () => {
        userType = 'patient';
        patientBtn?.classList.add('active');
        doctorBtn?.classList.remove('active');
    });

    doctorBtn?.addEventListener('click', () => {
        userType = 'doctor';
        doctorBtn?.classList.add('active');
        patientBtn?.classList.remove('active');
    });

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = (document.getElementById('username') as HTMLInputElement)?.value;
        const password = (document.getElementById('password') as HTMLInputElement)?.value;

        if (!username || !password) {
            showError('Please enter username and password');
            return;
        }

        try {
            if (userType === 'patient') {
                await loginUser(username, password);
                navigate('/dashboard');
            } else {
                await loginDoctor(username, password);
                navigate('/doctor-dashboard');
            }
        } catch (error: any) {
            showError(error.message || 'Login failed');
        }
    });

    document.getElementById('registerLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        renderRegisterPage();
    });
}

function renderRegisterPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <h2>Create Account</h2>
                    <p>Join MediBot today</p>
                </div>
                
                <div class="mb-3">
                    <div class="btn-group w-100" role="group">
                        <button type="button" class="btn btn-outline-primary active" id="patientBtn">Patient</button>
                        <button type="button" class="btn btn-outline-primary" id="doctorBtn">Doctor</button>
                    </div>
                </div>
                
                <form id="registerForm">
                    <div class="mb-3">
                        <label for="full_name" class="form-label">Full Name</label>
                        <input type="text" class="form-control" id="full_name" required>
                    </div>
                    <div class="mb-3">
                        <label for="username" class="form-label">Username</label>
                        <input type="text" class="form-control" id="username" required>
                    </div>
                    <div class="mb-3">
                        <label for="email" class="form-label">Email</label>
                        <input type="email" class="form-control" id="email" required>
                    </div>
                    <div id="specializationField" class="mb-3" style="display: none;">
                        <label for="specialization" class="form-label">Specialization</label>
                        <input type="text" class="form-control" id="specialization">
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label">Password</label>
                        <input type="password" class="form-control" id="password" required>
                    </div>
                    <div class="mb-3">
                        <button type="submit" class="btn btn-primary">Register</button>
                    </div>
                </form>
                
                <div class="text-center">
                    <p class="text-muted mb-0">Already have an account? <a href="#" id="loginLink">Login</a></p>
                </div>
                
                <div class="alert alert-danger mt-3" id="errorAlert" style="display: none;"></div>
            </div>
        </div>
    `;

    let userType = 'patient';
    const patientBtn = document.getElementById('patientBtn');
    const doctorBtn = document.getElementById('doctorBtn');
    const specializationField = document.getElementById('specializationField');
    const registerForm = document.getElementById('registerForm') as HTMLFormElement;

    patientBtn?.addEventListener('click', () => {
        userType = 'patient';
        patientBtn?.classList.add('active');
        doctorBtn?.classList.remove('active');
        if (specializationField) specializationField.style.display = 'none';
    });

    doctorBtn?.addEventListener('click', () => {
        userType = 'doctor';
        doctorBtn?.classList.add('active');
        patientBtn?.classList.remove('active');
        if (specializationField) specializationField.style.display = 'block';
    });

    registerForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData: any = {
            full_name: (document.getElementById('full_name') as HTMLInputElement)?.value,
            username: (document.getElementById('username') as HTMLInputElement)?.value,
            email: (document.getElementById('email') as HTMLInputElement)?.value,
            password: (document.getElementById('password') as HTMLInputElement)?.value,
        };

        if (userType === 'doctor') {
            formData.specialization = (document.getElementById('specialization') as HTMLInputElement)?.value;
        }

        try {
            if (userType === 'doctor') {
                const api = await import('../services/api');
                const response = await api.default.post('/api/doctors/register', formData);
                const data = response.data;
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify({ ...data.doctor, role: 'doctor' }));
                window.location.href = '/doctor-dashboard';
            } else {
                const api = await import('../services/api');
                const response = await api.default.post('/api/users/register', formData);
                const data = response.data;
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify({ ...data.user, role: 'user' }));
                window.location.href = '/dashboard';
            }
        } catch (error: any) {
            showError(error.response?.data?.error || error.message || 'Registration failed');
        }
    });

    document.getElementById('loginLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        renderLoginPage();
    });
}

function showError(message: string): void {
    const errorAlert = document.getElementById('errorAlert');
    if (errorAlert) {
        errorAlert.textContent = message;
        errorAlert.style.display = 'block';
        setTimeout(() => {
            errorAlert.style.display = 'none';
        }, 5000);
    }
}

