import api from './api';
import { Doctor } from '../types';

export async function getDoctors(): Promise<Doctor[]> {
    try {
        const response = await api.get('/api/doctors/list');
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch doctors');
    }
}

export async function getDoctor(doctorId: number): Promise<Doctor> {
    try {
        const response = await api.get(`/api/doctors/${doctorId}`);
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch doctor');
    }
}

export async function getDoctorAnalytics(): Promise<any> {
    try {
        const response = await api.get('/api/doctors/analytics');
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch analytics');
    }
}

