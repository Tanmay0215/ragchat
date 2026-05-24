import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db, ensureVectorExtension } from './db';
import routes from './routers';
import { auth } from './lib/auth';
import { toNodeHandler } from 'better-auth/node';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  // Allow all origins for development and widget embedding
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.WEB_URL || 'http://localhost:3000', process.env.WIDGET_URL || 'http://localhost:5173']
    : true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Better Auth routes - must be before express.json() middleware
app.use('/api/auth', toNodeHandler(auth));

// Express JSON middleware after auth routes
app.use(express.json());

app.use('/api', routes);

ensureVectorExtension().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

export { app, db };
