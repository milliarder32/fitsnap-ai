import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { initDatabase } from './database';
import { setupBot, handleWebhook } from './bot';
import authRoutes from './routes/auth';
import foodRoutes from './routes/food';
import userRoutes from './routes/user';
import paymentRoutes from './routes/payment';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.WEBAPP_URL,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/user', userRoutes);
app.use('/api/payment', paymentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Webhook receiver for Telegram (Telegraf webhook middleware)
app.post('/webhook', express.json(), handleWebhook());

// Initialize database and bot
async function startup() {
  try {
    await initDatabase();
    await setupBot();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 WebApp URL: ${process.env.WEBAPP_URL}`);
    });
  } catch (error) {
    console.error('❌ Startup failed:', error);
    process.exit(1);
  }
}

startup();
