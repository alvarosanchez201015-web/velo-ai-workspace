# VoltCompute: AI Leasing Platform

VoltCompute is a "Calm Tech" inspired fintech dashboard for renting access to high-performance AI models by the hour.

## 🚀 Features
- **AI Marketplace**: Rent access to GPT-4, Claude 3, DeepSeek, and more.
- **Persistent Chat**: SQLite-backed history with "Active" vs "Expired" states.
- **Real-time Wallet**: simulated burn rates and live currency conversion.
- **Live Deploy**: Animated deployment of compute nodes.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, TailwindCSS, Framer Motion.
- **Backend**: Node.js, Express, Better-SQLite3.
- **Persistence**: Local SQLite databases (`leases.db`, `chat.db`).

## 📦 Deployment (Docker)

If you have Docker Desktop installed, you can spin up the entire stack with one command:

```bash
docker compose up --build
```
- **Frontend**: http://localhost:8080
- **Backend**: http://localhost:3000

## 🔧 Manual Setup (Local Dev)

### Backend
1. Go to `voltcompute-backend`:
   ```bash
   cd voltcompute-backend
   npm install
   node server.js
   ```
2. Server runs on `http://localhost:3000`.

### Frontend
1. Go to `voltcompute-frontend`:
   ```bash
   cd voltcompute-frontend
   npm install
   npm run dev
   ```
2. App runs on `http://localhost:5173`.

## 🔑 Environment Variables
Create a `.env` in `voltcompute-backend` if you want to use real AI keys:
```env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-...
```

## 🏥 Health Checks
- Backend Status: `GET http://localhost:3000/health`
