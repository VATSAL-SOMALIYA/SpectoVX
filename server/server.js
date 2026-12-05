import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { Server as SocketIOServer } from 'socket.io';

import { connectDB } from './config/db.js';
import { ensureSeeded } from './seed/seedData.js';
import transactionRoutes from './routes/transactionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import eventsRoutes from './routes/eventsRoutes.js';
import intentRoutes from './routes/intentRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { startLiveSimulator } from './services/liveSimulator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new SocketIOServer(server, {
  cors: {
    origin: [allowedOrigin, 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH'],
  },
});

app.set('io', io);

app.use(cors({ origin: [allowedOrigin, 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'WebMorph API',
    llmProvider: process.env.LLM_PROVIDER || 'gemini',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api', intentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  await connectDB();
  await ensureSeeded(false);
  startLiveSimulator(io);

  server.listen(PORT, () => {
    console.log(`[WebMorph Server] Running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
