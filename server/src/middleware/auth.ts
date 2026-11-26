import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export interface AuthUser {
  id: string;
  role: 'TRAVELLER' | 'CREATOR' | 'ADMIN';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (env.nodeEnv !== 'production') {
    const devUserId = req.header('x-dev-user-id');
    const devRole = (req.header('x-dev-user-role') as AuthUser['role']) || 'TRAVELLER';
    if (devUserId) {
      req.user = { id: devUserId, role: devRole };
      return next();
    }
  }
  return res.status(401).json({ error: 'unauthorized' });
}

export function requireRole(...roles: AuthUser['role'][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'forbidden' });
    }
    next();
  };
}
