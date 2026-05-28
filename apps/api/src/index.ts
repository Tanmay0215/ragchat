import express from 'express';
import dotenv from 'dotenv';
import { db } from './db';
import routes from './routers';
import { auth } from './lib/auth';
import { dashboardCors } from './middleware/cors';
import { toNodeHandler } from 'better-auth/node';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Better Auth routes - must be before express.json() middleware
app.use('/api/auth', dashboardCors, toNodeHandler(auth));

// Express JSON middleware after auth routes
app.use(express.json());

app.use('/api', routes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { app, db };
