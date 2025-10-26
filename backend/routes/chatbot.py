from flask import Blueprint, request, jsonify
from models import db, ChatLog, Reminder
from auth import token_required
from datetime import datetime, timedelta
import re

chatbot_bp = Blueprint('chatbot', __name__, url_prefix='/api/chatbot')

# Medical knowledge base (symptom-based)
MEDICAL_RESPONSES = {
    'fever': {
        'symptoms': ['fever', 'temperature', 'hot', 'chills'],
        'response': 'A fever typically indicates an infection. Please rest, stay hydrated, and take over-the-counter fever reducers like acetaminophen if advised by your doctor. If fever persists >3 days or is very high (>103°F), consult a doctor.',
        'severity': 'medium'
    },
    'headache': {
        'symptoms': ['headache', 'head pain', 'migraine'],
        'response': 'For headaches, try resting in a dark room, staying hydrated, and using a cold compress. Avoid triggers like stress, dehydration, or certain foods. If severe or frequent, consult a healthcare provider.',
        'severity': 'low'
    },
    'cough': {
        'symptoms': ['cough', 'coughing', 'sore throat'],
        'response': 'Stay hydrated with warm liquids and honey. Avoid irritants like smoke. If cough persists >2 weeks, is severe, or includes blood, see a doctor immediately.',
        'severity': 'medium'
    },
    'nausea': {
        'symptoms': ['nausea', 'vomiting', 'upset stomach'],
        'response': 'For nausea, avoid heavy meals, stay hydrated with small sips, and try ginger tea. Avoid strong odors. If persistent or accompanied by severe symptoms, seek medical attention.',
        'severity': 'medium'
    },
    'cold': {
        'symptoms': ['cold', 'runny nose', 'congestion', 'sneezing'],
        'response': 'For cold symptoms, rest, stay hydrated, use saline nasal sprays, and take steamy showers. Most colds resolve in 7-10 days. If symptoms worsen or persist, consult a doctor.',
        'severity': 'low'
    },
    'diarrhea': {
        'symptoms': ['diarrhea', 'loose stools', 'stomach upset'],
        'response': 'Stay hydrated with clear fluids and oral rehydration solutions. Avoid dairy and fatty foods. Rest. If diarrhea persists >2 days or includes severe symptoms, see a doctor.',
        'severity': 'medium'
    },
    'appointment': {
        'keywords': ['appointment', 'book', 'schedule', 'see doctor', 'consult'],
        'response': 'I can help you book an appointment! Please visit the appointments section and select a doctor. Would you like me to guide you through booking?',
        'severity': 'info'
    },
    'emergency': {
        'keywords': ['emergency', 'chest pain', 'difficulty breathing', 'severe pain', 'unconscious'],
        'response': 'If you\'re experiencing a medical emergency, please call emergency services (911) immediately. This chatbot provides general information only and is not a substitute for emergency medical care.',
        'severity': 'high'
    }
}

def analyze_user_message(message):
    """Analyze user message and generate appropriate response"""
    message_lower = message.lower()
    
    # Check for emergency keywords first
    for key, data in MEDICAL_RESPONSES.items():
        keywords = data.get('keywords', [])
        symptoms = data.get('symptoms', [])
        
        for keyword in keywords + symptoms:
            if keyword in message_lower:
                return data['response'], data.get('severity', 'info')
    
    # If no specific match, provide general advice
    return (
        "I'm MediBot, your virtual healthcare assistant. I can help you with:\n"
        "- Symptom guidance and general health information\n"
        "- Booking appointments with doctors\n"
        "- Medicine and follow-up reminders\n"
        "- Basic health queries\n\n"
        "Please describe your symptoms or ask your question, and I'll try to help you. "
        "Remember, this is not a substitute for professional medical care. "
        "For emergencies, please contact emergency services immediately.",
        'info'
    )

@chatbot_bp.route('/chat', methods=['POST'])
@token_required
def chat():
    """Handle chatbot messages"""
    try:
        data = request.json
        message = data.get('message', '').strip()
        
        if not message:
            return jsonify({'error': 'Message is required'}), 400
        
        user_id = request.user_id
        
        # Get response from chatbot
        response, severity = analyze_user_message(message)
        
        # Determine category
        category = 'general'
        if any(keyword in message.lower() for keyword in ['appointment', 'book', 'schedule']):
            category = 'appointment'
        elif any(keyword in message.lower() for keyword in ['fever', 'headache', 'cough', 'pain', 'symptom']):
            category = 'symptom'
        
        # Save chat log
        chat_log = ChatLog(
            user_id=user_id,
            message=message,
            response=response,
            category=category
        )
        db.session.add(chat_log)
        db.session.commit()
        
        return jsonify({
            'response': response,
            'severity': severity,
            'category': category
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400


@chatbot_bp.route('/history', methods=['GET'])
@token_required
def get_chat_history():
    """Get user chat history"""
    try:
        user_id = request.user_id
        
        # Get recent chats (last 50)
        chat_logs = ChatLog.query.filter_by(user_id=user_id).order_by(ChatLog.created_at.desc()).limit(50).all()
        
        return jsonify([log.to_dict() for log in chat_logs]), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@chatbot_bp.route('/create-reminder', methods=['POST'])
@token_required
def create_reminder():
    """Create a reminder from chatbot"""
    try:
        data = request.json
        
        if not all(k in data for k in ['title', 'reminder_date']):
            return jsonify({'error': 'Title and reminder date required'}), 400
        
        user_id = request.user_id
        
        reminder_date = datetime.fromisoformat(data['reminder_date'].replace('Z', '+00:00'))
        
        reminder = Reminder(
            user_id=user_id,
            title=data['title'],
            description=data.get('description', ''),
            reminder_type=data.get('reminder_type', 'reminder'),
            reminder_date=reminder_date,
            status='pending'
        )
        
        db.session.add(reminder)
        db.session.commit()
        
        return jsonify({
            'message': 'Reminder created successfully',
            'reminder': reminder.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

