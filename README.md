# VibeLend - Enterprise Loan Origination System

A modern, full-stack loan origination platform with intelligent credit decisioning powered by CreditBrain AI.

## 🏗 Architecture

**Monorepo Structure:**
- `backend/` - FastAPI + SQLModel backend with CreditBrain logic
- `frontend/` - React + Vite + Tailwind CSS frontend

## 🚀 Quick Start (Docker)

Run the entire stack with Docker Compose:

```bash
docker-compose up --build
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 💻 Local Development

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## 🧠 CreditBrain Logic

The loan decisioning engine follows these rules:

1. **Credit Score < 550**: Immediate rejection
2. **Credit Score > 700**: Approval with Prime Rate (5.5%)
3. **High DTI** (requested amount > income × 0.35 × 5): Rejection
4. **Otherwise**: Approval with Subprime Rate (12%)

## 📊 Tech Stack

**Backend:**
- FastAPI
- SQLModel
- Pydantic
- Uvicorn
- SQLite (development)

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- Axios

## 🎨 Features

- ✨ Modern glassmorphism UI with gradient animations
- 🎯 Real-time credit score evaluation
- 📊 Interactive loan application form
- ✅ Instant approval/rejection feedback
- 💾 Application persistence with SQLite
- 🔄 Hot reload for both frontend and backend

## 📝 API Endpoints

- `GET /` - Health check
- `POST /apply` - Submit loan application
- `GET /applications/{id}` - Retrieve application by ID

## 🛠 Development Notes

- Backend runs on port **8000**
- Frontend runs on port **5173**
- CORS is configured for local development
- SQLite database is created automatically on first run

---

Built with ❤️ using FastAPI, React, and Docker
