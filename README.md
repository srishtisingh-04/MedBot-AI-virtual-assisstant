# MediBot - Virtual Healthcare Assistant

Full-stack healthcare assistant application with AI chatbot, appointment booking, and patient management.

## 🚀 Quick Start

### Option 1: Automated (Windows)
**Double-click:** `RUN.bat`

### Option 2: Manual

**Backend:**
```bash
cd backend
python app.py
```

**Frontend:**
```bash
cd frontend
npm run dev
```

Then open: **http://localhost:3000**

**Login:** Username: `dr.smith`, Password: `password123`

## 📁 Project Structure

```
MediBot/
├── RUN.bat              # Launch script
├── backend/             # Flask API (Python)
├── frontend/            # TypeScript UI
├── database/            # MySQL schema
└── README.md            # This file
```

## ✨ Features

- 🤖 **AI Chatbot** - Health queries and symptom guidance
- 🔐 **JWT Authentication** - Secure login for patients and doctors
- 📅 **Appointment Booking** - Book, view, and cancel appointments
- 📊 **Patient Dashboard** - Manage profile and appointments
- 👨‍⚕️ **Doctor Dashboard** - Analytics and patient management
- 📱 **Responsive UI** - Modern Bootstrap design

## 🛠️ Tech Stack

- **Backend:** Python Flask, JWT auth, SQLite/MySQL
- **Frontend:** TypeScript, Vite, Bootstrap 5
- **Database:** SQLite (default) or MySQL

## 📋 Requirements

- Python 3.8+
- Node.js 16+
- npm or yarn

## 🎯 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/MediBot.git
   cd MediBot
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Run the application:**
   ```bash
   # From project root
   python backend/app.py
   npm run dev --prefix frontend
   ```

## 🎓 Usage

1. **Start:** Double-click `RUN.bat` or run manual commands above
2. **Access:** http://localhost:3000
3. **Register:** Create a new account or login with sample credentials

## 📝 Database

**Default:** SQLite (works out of the box, no setup needed)

**Optional:** MySQL for production
- Install MySQL
- Import `database/schema.sql`

## 🔧 Configuration

The app uses SQLite by default (no database setup needed). To use MySQL:
- Edit `backend/config.py`
- Set up MySQL and update connection string

## 📚 API Endpoints

- `POST /api/users/register` - Register patient
- `POST /api/users/login` - Login patient
- `POST /api/doctors/register` - Register doctor
- `POST /api/doctors/login` - Login doctor
- `GET /api/appointments/` - Get appointments
- `POST /api/appointments/` - Create appointment
- `POST /api/chatbot/chat` - Chat with bot
- `GET /api/chatbot/history` - Get chat history

## 🐛 Troubleshooting

- **Port already in use:** Change ports in config files
- **Database errors:** SQLite is automatic, no setup needed
- **Module not found:** Run `pip install -r backend/requirements.txt` and `npm install` in frontend

## 📄 License

Educational Project - For Learning Purposes Only

## ⚠️ Disclaimer

This application is for educational purposes only. It provides general health information and should not replace professional medical advice.

## 🤝 Contributing

Feel free to fork, improve, and submit pull requests!

---

**Made with ❤️ for healthcare accessibility**
