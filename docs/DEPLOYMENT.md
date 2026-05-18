# FitSnap AI Deployment Guide

## Prerequisites
- Node.js 18+
- OpenAI API key
- Telegram Bot Token

## Quick Deploy Options

### Option 1: Vercel + Railway
**Frontend (Vercel):**
```bash
cd frontend
vercel --prod
```

**Backend (Railway):**
```bash
cd backend
railway login
railway init
railway add
railway deploy
```

### Option 2: Single Docker Deploy
```bash
docker-compose up -d
```

### Option 3: Manual Deploy
Backend:
```bash
cd backend
npm install
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm install
npm run build
npm run preview
```

## Environment Setup
Copy .env.example to .env and fill:

```
BOT_TOKEN=get_from_botfather
OPENAI_API_KEY=get_from_openai
GOOGLE_API_KEY=get_from_google
WEBHOOK_URL=https://your-backend-domain.com/webhook
WEBAPP_URL=https://your-frontend-domain.com
```

## Post-Deploy Steps
Set Bot Commands in @BotFather:
```
/start - Launch FitSnap AI
```
Set Mini App URL in @BotFather.

Test webhook:
```bash
curl -X GET https://your-backend-domain.com/health
```
