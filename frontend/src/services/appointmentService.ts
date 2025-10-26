import api from './api';
import { Appointment } from '../types';

export async function createAppointment(appointmentData: {
    doctor_id: number;
    appointment_date: string;
    reason?: string;
}): Promise<Appointment> {
    try {
        const response = await api.post('/api/appointments/', appointmentData);
        return response.data.appointment;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create appointment');
    }
}

export async function getUserAppointments(): Promise<Appointment[]> {
    try {
        const response = await api.get('/api/appointments/');
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch appointments');
    }
}

export async function updateAppointment(appointmentId: number, data: Partial<Appointment>): Promise<Appointment> {
    try {
        const response = await api.put(`/api/appointments/${appointmentId}`, data);
        return response.data.appointment;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to update appointment');
    }
}

export async function cancelAppointment(appointmentId: number): Promise<void> {
    try {
        await api.delete(`/api/appointments/${appointmentId}`);
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to cancel appointment');
    }
}

