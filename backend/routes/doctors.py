from flask import Blueprint, request, jsonify
from models import db, Doctor, Appointment, ChatLog
from auth import token_required, admin_required, generate_token

doctors_bp = Blueprint('doctors', __name__, url_prefix='/api/doctors')

@doctors_bp.route('/register', methods=['POST'])
def register():
    """Register a new doctor"""
    try:
        data = request.json
        
        # Validate required fields
        if not all(k in data for k in ['username', 'email', 'password', 'full_name', 'specialization']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if doctor already exists
        if Doctor.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Username already exists'}), 400
        
        if Doctor.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already exists'}), 400
        
        # Create new doctor
        doctor = Doctor(
            username=data['username'],
            email=data['email'],
            full_name=data['full_name'],
            specialization=data['specialization'],
            phone=data.get('phone'),
            qualification=data.get('qualification'),
            experience_years=data.get('experience_years', 0)
        )
        doctor.set_password(data['password'])
        
        db.session.add(doctor)
        db.session.commit()
        
        # Generate token
        token = generate_token(doctor.id, doctor.username, 'doctor')
        
        return jsonify({
            'message': 'Doctor registered successfully',
            'doctor': doctor.to_dict(),
            'token': token
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400


@doctors_bp.route('/login', methods=['POST'])
def login():
    """Doctor login"""
    try:
        data = request.json
        
        if not all(k in data for k in ['username', 'password']):
            return jsonify({'error': 'Username and password required'}), 400
        
        doctor = Doctor.query.filter_by(username=data['username']).first()
        
        if not doctor or not doctor.check_password(data['password']):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Generate token
        token = generate_token(doctor.id, doctor.username, 'doctor')
        
        return jsonify({
            'message': 'Login successful',
            'doctor': doctor.to_dict(),
            'token': token
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@doctors_bp.route('/list', methods=['GET'])
@token_required
def list_doctors():
    """Get list of all doctors"""
    try:
        doctors = Doctor.query.all()
        return jsonify([doctor.to_dict() for doctor in doctors]), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@doctors_bp.route('/<int:doctor_id>', methods=['GET'])
@token_required
def get_doctor(doctor_id):
    """Get specific doctor details"""
    try:
        doctor = Doctor.query.get_or_404(doctor_id)
        return jsonify(doctor.to_dict()), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@doctors_bp.route('/appointments', methods=['GET'])
@admin_required
def get_doctor_appointments():
    """Get appointments for a doctor"""
    try:
        doctor_id = request.args.get('doctor_id')
        
        if doctor_id:
            appointments = Appointment.query.filter_by(doctor_id=doctor_id).all()
        else:
            appointments = Appointment.query.all()
        
        return jsonify([app.to_dict() for app in appointments]), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@doctors_bp.route('/analytics', methods=['GET'])
@admin_required
def get_analytics():
    """Get analytics data for doctors"""
    try:
        total_appointments = Appointment.query.count()
        pending_appointments = Appointment.query.filter_by(status='pending').count()
        completed_appointments = Appointment.query.filter_by(status='completed').count()
        
        # Get top queries from chat logs
        chat_logs = ChatLog.query.limit(10).order_by(ChatLog.created_at.desc()).all()
        
        return jsonify({
            'total_appointments': total_appointments,
            'pending_appointments': pending_appointments,
            'completed_appointments': completed_appointments,
            'recent_chats': [log.to_dict() for log in chat_logs]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400

