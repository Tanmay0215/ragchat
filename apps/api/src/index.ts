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
  origin: [
    (process.env.WEB_URL || 'http://localhost:3000').replace(/\/$/, ''),
    (process.env.WIDGET_URL || 'http://localhost:5173').replace(/\/$/, ''),
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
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
