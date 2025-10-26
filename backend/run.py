#!/usr/bin/env python3
"""
MediBot Flask Application Runner
"""
from app import create_app

if __name__ == '__main__':
    app = create_app()
    print("=" * 50)
    print("MediBot API Server Starting...")
    print("=" * 50)
    print("Server: http://localhost:5000")
    print("Health Check: http://localhost:5000/api/health")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)

