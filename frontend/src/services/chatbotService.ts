import api from './api';
import { ChatLog } from '../types';

export async function sendChatMessage(message: string): Promise<{
    response: string;
    severity: string;
    category: string;
}> {
    try {
        const response = await api.post('/api/chatbot/chat', { message });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to send message');
    }
}

export async function getChatHistory(): Promise<ChatLog[]> {
    try {
        const response = await api.get('/api/chatbot/history');
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to fetch chat history');
    }
}

export async function createReminder(reminderData: {
    title: string;
    description?: string;
    reminder_type: string;
    reminder_date: string;
}): Promise<void> {
    try {
        await api.post('/api/chatbot/create-reminder', reminderData);
    } catch (error: any) {
        throw new Error(error.response?.data?.error || 'Failed to create reminder');
    }
}

