import { Request, Response, NextFunction } from 'express';
import { auth } from '../lib/auth';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name?: string | null;
  };
  session?: any;
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    // Get session from cookies/headers
    const session = await auth.api.getSession({
      headers: req.headers as any,
    });
    
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name || null,
    };
    req.session = session;

    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

