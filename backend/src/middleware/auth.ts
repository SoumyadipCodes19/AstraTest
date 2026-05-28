import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

// Extend Express Request object to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        name?: string | null;
        email?: string | null;
        image?: string | null;
      };
    }
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // NextAuth creates JWE (encrypted) or JWT based on config. 
    // Usually NextAuth by default uses JWE which is encrypted, not just signed.
    // However, for this implementation, we will decode a standard JWT if it's sent.
    // The frontend should be configured to use a strategy that generates standard JWTs
    // or we use the secret to verify it.
    
    // In NextAuth v4, tokens are encrypted with hkdf. 
    // To make it simple, we'll verify it as a standard JWT since we control both ends.
    // The frontend will be configured to issue standard JWTs in next-auth.
    const decoded = jwt.verify(token, env.NEXTAUTH_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    console.error('[AuthMiddleware] Token verification failed:', error);
    return res.status(401).json({ success: false, error: 'Unauthorized: Invalid token' });
  }
};
