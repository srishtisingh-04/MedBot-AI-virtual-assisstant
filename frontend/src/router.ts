import { getAuthState } from './services/authService';
import { renderLoginPage } from './pages/loginPage';
import { renderDashboardPage } from './pages/dashboardPage';
import { renderDoctorDashboardPage } from './pages/doctorDashboardPage';
import { renderAppointmentsPage } from './pages/appointmentsPage';
import { renderChatbotPage } from './pages/chatbotPage';
import { renderProfilePage } from './pages/profilePage';

type Route = {
    path: string;
    handler: () => void;
    requiresAuth?: boolean;
    requiresRole?: 'user' | 'doctor';
};

const routes: Route[] = [
    { path: '/login', handler: renderLoginPage },
    { path: '/dashboard', handler: renderDashboardPage, requiresAuth: true, requiresRole: 'user' },
    { path: '/doctor-dashboard', handler: renderDoctorDashboardPage, requiresAuth: true, requiresRole: 'doctor' },
    { path: '/appointments', handler: renderAppointmentsPage, requiresAuth: true, requiresRole: 'user' },
    { path: '/chatbot', handler: renderChatbotPage, requiresAuth: true, requiresRole: 'user' },
    { path: '/profile', handler: renderProfilePage, requiresAuth: true }
];

let currentRoute = '/login';

export function initRouter(): void {
    // Handle initial route
    handleRoute();
    
    // Handle browser back/forward
    window.addEventListener('popstate', () => {
        handleRoute();
    });
}

export function navigate(path: string): void {
    if (path !== currentRoute) {
        currentRoute = path;
        window.history.pushState({}, '', path);
        handleRoute();
    }
}

function handleRoute(): void {
    const path = window.location.pathname;
    const route = routes.find(r => r.path === path) || routes[0];
    
    // Check authentication
    if (route.requiresAuth) {
        const authState = getAuthState();
        
        if (!authState.isAuthenticated) {
            window.location.href = '/login';
            return;
        }
        
        // Check role requirement
        if (route.requiresRole && authState.role !== route.requiresRole) {
            // Redirect to appropriate dashboard
            if (authState.role === 'doctor') {
                window.location.href = '/doctor-dashboard';
            } else {
                window.location.href = '/dashboard';
            }
            return;
        }
    }
    
    // Redirect authenticated users away from login
    if (path === '/login' && getAuthState().isAuthenticated) {
        const authState = getAuthState();
        if (authState.role === 'doctor') {
            window.location.href = '/doctor-dashboard';
        } else {
            window.location.href = '/dashboard';
        }
        return;
    }
    
    currentRoute = path;
    route.handler();
}

