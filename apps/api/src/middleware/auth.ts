import { Request, Response, NextFunction } from 'express';
import { auth } from '../lib/auth';
import { db } from '../db';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name?: string | null;
    organizationId?: string | null;
  };
  session?: any;
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const session = await auth.api.getSession({
      headers: req.headers as any,
    });

    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const dbUser = await db.query.user.findFirst({
      where: eq(schema.user.id, session.user.id),
      columns: { organizationId: true }
    });

    req.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name || null,
      organizationId: dbUser?.organizationId || null,
    };
    req.session = session;

    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
