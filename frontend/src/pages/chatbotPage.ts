import { getAuthState, logout } from '../services/authService';
import { sendChatMessage, getChatHistory } from '../services/chatbotService';
import { ChatLog } from '../types';
import { navigate } from '../router';

export function renderChatbotPage(): void {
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
                            <a class="nav-link active" href="#"><i class="bi bi-chat-dots"></i> Chat Bot</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="logoutLink"><i class="bi bi-box-arrow-right"></i> Logout</a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>

        <div class="dashboard-container">
            <div class="chatbot-container">
                <div class="chatbot-header">
                    <h4><i class="bi bi-robot"></i> MediBot - Your Healthcare Assistant</h4>
                    <p class="mb-0">Ask me anything about your health</p>
                </div>
                
                <div class="chatbot-messages" id="chatMessages">
                    <div class="message bot fade-in">
                        <div class="message-bubble">
                            <strong>MediBot:</strong> Hello! I'm your virtual healthcare assistant. How can I help you today? 
                            You can ask me about symptoms, schedule appointments, or get health information.
                        </div>
                    </div>
                </div>
                
                <div class="chatbot-input">
                    <input type="text" id="messageInput" placeholder="Type your message here..." />
                    <button class="btn btn-primary" id="sendBtn">
                        <i class="bi bi-send-fill"></i> Send
                    </button>
                </div>
            </div>
        </div>
    `;

    loadChatHistory();

    const messageInput = document.getElementById('messageInput') as HTMLInputElement;
    const sendBtn = document.getElementById('sendBtn');

    sendBtn?.addEventListener('click', sendMessage);
    messageInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Navigation listeners
    document.getElementById('dashboardNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/dashboard');
    });

    document.getElementById('appointmentsNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/appointments');
    });

    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
}

async function sendMessage(): Promise<void> {
    const messageInput = document.getElementById('messageInput') as HTMLInputElement;
    const chatMessages = document.getElementById('chatMessages');
    
    const message = messageInput.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    chatMessages!.innerHTML += `
        <div class="message user fade-in">
            <div class="message-bubble">
                ${message}
            </div>
        </div>
    `;
    
    // Clear input
    messageInput.value = '';
    
    // Show typing indicator
    chatMessages!.innerHTML += `
        <div class="message bot fade-in">
            <div class="message-bubble">
                <i class="bi bi-three-dots"></i> Typing...
            </div>
        </div>
    `;
    
    chatMessages!.scrollTop = chatMessages!.scrollHeight;
    
    try {
        const response = await sendChatMessage(message);
        
        // Remove typing indicator
        chatMessages!.innerHTML = chatMessages!.innerHTML.replace(/<i class="bi bi-three-dots"><\/i> Typing.../g, '');
        
        // Add bot response
        chatMessages!.innerHTML += `
            <div class="message bot fade-in">
                <div class="message-bubble">
                    <strong>MediBot:</strong> ${response.response}
                </div>
            </div>
        `;
        
        // Scroll to bottom
        chatMessages!.scrollTop = chatMessages!.scrollHeight;
    } catch (error: any) {
        // Remove typing indicator
        chatMessages!.innerHTML = chatMessages!.innerHTML.replace(/<i class="bi bi-three-dots"><\/i> Typing.../g, '');
        
        // Show error
        chatMessages!.innerHTML += `
            <div class="message bot fade-in">
                <div class="message-bubble" style="background: #fff1f0; border-color: #ff4d4f;">
                    <strong>Error:</strong> ${error.message || 'Failed to send message'}
                </div>
            </div>
        `;
    }
    
    chatMessages!.scrollTop = chatMessages!.scrollHeight;
}

async function loadChatHistory(): Promise<void> {
    try {
        const history = await getChatHistory();
        
        // Don't load old chats, just show the welcome message
        // In production, you might want to show recent history
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

