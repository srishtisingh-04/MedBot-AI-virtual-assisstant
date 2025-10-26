from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from models import db
from routes.users import users_bp
from routes.doctors import doctors_bp
from routes.appointments import appointments_bp
from routes.chatbot import chatbot_bp

def create_app():
    """Create and configure Flask application"""
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    db.init_app(app)
    
    # Enable CORS
    CORS(app, origins=Config.CORS_ORIGINS)
    
    # Register blueprints
    app.register_blueprint(users_bp)
    app.register_blueprint(doctors_bp)
    app.register_blueprint(appointments_bp)
    app.register_blueprint(chatbot_bp)
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'healthy', 'service': 'MediBot API'}), 200
    
    # Root endpoint
    @app.route('/', methods=['GET'])
    def root():
        return jsonify({
            'message': 'Welcome to MediBot API',
            'version': '1.0.0',
            'endpoints': {
                'health': '/api/health',
                'users': '/api/users/*',
                'doctors': '/api/doctors/*',
                'appointments': '/api/appointments/*',
                'chatbot': '/api/chatbot/*'
            }
        }), 200
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({'error': 'Internal server error'}), 500
    
    # Create database tables
    with app.app_context():
        try:
            db.create_all()
            print("✓ Database connection successful")
        except Exception as e:
            print(f"⚠ WARNING: Database connection failed: {e}")
            print("⚠ Make sure MySQL is running and database 'medibot_db' exists")
            print("⚠ Check your .env file for correct credentials")
            print("⚠ See DATABASE_SETUP.md for setup instructions")
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)

