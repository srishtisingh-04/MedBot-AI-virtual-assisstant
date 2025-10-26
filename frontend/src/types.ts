// Type definitions for MediBot

export interface User {
    id: number;
    username: string;
    email: string;
    full_name: string;
    date_of_birth?: string;
    phone?: string;
    created_at?: string;
}

export interface Doctor {
    id: number;
    username: string;
    email: string;
    full_name: string;
    specialization: string;
    phone?: string;
    qualification?: string;
    experience_years: number;
    created_at?: string;
}

export interface Appointment {
    id: number;
    user_id: number;
    doctor_id: number;
    appointment_date: string;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    reason?: string;
    notes?: string;
    created_at?: string;
    doctor_name?: string;
    patient_name?: string;
}

export interface ChatLog {
    id: number;
    user_id: number;
    message: string;
    response: string;
    category?: string;
    created_at?: string;
}

export interface Reminder {
    id: number;
    user_id: number;
    title: string;
    description?: string;
    reminder_type: string;
    reminder_date: string;
    status: 'pending' | 'completed' | 'skipped';
    created_at?: string;
}

export interface ApiResponse<T> {
    data?: any;
    error?: string;
    message?: string;
}

export interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
    role: 'user' | 'doctor' | null;
}

