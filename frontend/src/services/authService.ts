import api from './api';
import { User, Doctor, AuthState } from '../types';

let authState: AuthState = {
    isAuthenticated: false,
    user: null,
    token: null,
    role: null
};

export function updateAuthState(state: Partial<AuthState>) {
    authState = { ...authState, ...state };
}

export function getAuthState(): AuthState {
    return { ...authState };
}

export function loadUserProfile(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
        try {
            const user = JSON.parse(userStr);
            updateAuthState({
                isAuthenticated: true,
                user,
                token,
                role: user.role || 'user'
            });
        } catch (error) {
            console.error('Error loading user profile:', error);
            clearAuth();
        }
    }
}

export function clearAuth(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthState({
        isAuthenticated: false,
        user: null,
        token: null,
        role: null
    });
}

export async function registerUser(data: any): Promise<{ user: User; token: string }> {
    try {
        const response = await api.post('/api/users/register', data);
        const { user, token } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        updateAuthState({
            isAuthenticated: true,
            user,
            token,
            role: 'user'
        });
        
        return { user, token };
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Registration failed');
    }
}

export async function loginUser(username: string, password: string): Promise<{ user: User; token: string }> {
    try {
        const response = await api.post('/api/users/login', { username, password });
        const { user, token } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify({ ...user, role: 'user' }));
        
        updateAuthState({
            isAuthenticated: true,
            user: { ...user, role: 'user' } as User,
            token,
            role: 'user'
        });
        
        return { user, token };
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Login failed');
    }
}

export async function loginDoctor(username: string, password: string): Promise<{ doctor: Doctor; token: string }> {
    try {
        const response = await api.post('/api/doctors/login', { username, password });
        const { doctor, token } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify({ ...doctor, role: 'doctor' }));
        
        updateAuthState({
            isAuthenticated: true,
            user: { ...doctor, role: 'doctor' } as any,
            token,
            role: 'doctor'
        });
        
        return { doctor, token };
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Login failed');
    }
}

export function logout(): void {
    clearAuth();
    window.location.href = '/login';
}

export function requireAuth(role?: 'user' | 'doctor'): boolean {
    const state = getAuthState();
    
    if (!state.isAuthenticated) {
        return false;
    }
    
    if (role && state.role !== role) {
        return false;
    }
    
    return true;
}

