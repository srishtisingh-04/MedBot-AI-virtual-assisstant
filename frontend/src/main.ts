import { initRouter } from './router';
import { loadUserProfile } from './services/authService';
import './styles.css';

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Load user profile if token exists
    loadUserProfile();
    
    // Initialize router
    initRouter();
});

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

