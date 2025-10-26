from flask import Blueprint, request, jsonify
from models import db, Appointment, Reminder
from auth import token_required, admin_required
from datetime import datetime, timedelta

appointments_bp = Blueprint('appointments', __name__, url_prefix='/api/appointments')

@appointments_bp.route('/', methods=['POST'])
@token_required
def create_appointment():
    """Create a new appointment"""
    try:
        data = request.json
        
        if not all(k in data for k in ['doctor_id', 'appointment_date']):
            return jsonify({'error': 'Doctor ID and appointment date required'}), 400
        
        user_id = request.user_id
        
        # Parse appointment date
        appointment_date = datetime.fromisoformat(data['appointment_date'].replace('Z', '+00:00'))
        
        # Create appointment
        appointment = Appointment(
            user_id=user_id,
            doctor_id=data['doctor_id'],
            appointment_date=appointment_date,
            reason=data.get('reason', ''),
            status='pending'
        )
        
        db.session.add(appointment)
        db.session.commit()
        
        # Create reminder for appointment
        reminder = Reminder(
            user_id=user_id,
            title=f'Appointment with Dr. {appointment.doctor.full_name}',
            description=f'Your appointment is scheduled for {appointment_date.strftime("%Y-%m-%d %H:%M")}',
            reminder_type='appointment',
            reminder_date=appointment_date,
            status='pending'
        )
        
        db.session.add(reminder)
        db.session.commit()
        
        return jsonify({
            'message': 'Appointment created successfully',
            'appointment': appointment.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400


@appointments_bp.route('/', methods=['GET'])
@token_required
def get_appointments():
    """Get user appointments"""
    try:
        user_id = request.user_id
        appointments = Appointment.query.filter_by(user_id=user_id).order_by(Appointment.appointment_date).all()
        
        return jsonify([app.to_dict() for app in appointments]), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@appointments_bp.route('/<int:appointment_id>', methods=['GET'])
@token_required
def get_appointment(appointment_id):
    """Get specific appointment"""
    try:
        appointment = Appointment.query.get_or_404(appointment_id)
        
        # Check if user has access to this appointment
        if request.role != 'doctor' and appointment.user_id != request.user_id:
            return jsonify({'error': 'Access denied'}), 403
        
        return jsonify(appointment.to_dict()), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@appointments_bp.route('/<int:appointment_id>', methods=['PUT'])
@token_required
def update_appointment(appointment_id):
    """Update appointment status (cancel for users, update for doctors)"""
    try:
        appointment = Appointment.query.get_or_404(appointment_id)
        
        # Check access
        if request.role != 'doctor' and appointment.user_id != request.user_id:
            return jsonify({'error': 'Access denied'}), 403
        
        data = request.json
        
        # Update status
        if 'status' in data:
            if request.role == 'doctor':
                appointment.status = data['status']
            elif request.user_id == appointment.user_id and data['status'] == 'cancelled':
                appointment.status = 'cancelled'
            else:
                return jsonify({'error': 'Cannot update status'}), 403
        
        # Update other fields (only for doctors)
        if request.role == 'doctor':
            if 'notes' in data:
                appointment.notes = data['notes']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Appointment updated successfully',
            'appointment': appointment.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400


@appointments_bp.route('/<int:appointment_id>', methods=['DELETE'])
@token_required
def cancel_appointment(appointment_id):
    """Cancel appointment"""
    try:
        appointment = Appointment.query.get_or_404(appointment_id)
        
        # Check if user owns this appointment
        if appointment.user_id != request.user_id:
            return jsonify({'error': 'Access denied'}), 403
        
        appointment.status = 'cancelled'
        db.session.commit()
        
        return jsonify({'message': 'Appointment cancelled successfully'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

