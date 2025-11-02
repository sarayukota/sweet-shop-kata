// src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend the Request object to include the decoded user information
declare module 'express-serve-static-core' {
  interface Request {
    userId?: number;
    userRole?: 'customer' | 'admin';
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_must_be_changed';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // 1. Check for Authorization header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        // 2. Verify and decode token
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string; role: 'customer' | 'admin' };
        
        // 3. Attach user info to request
        req.userId = decoded.userId;
        req.userRole = decoded.role;
        
        // 4. Proceed to the next middleware/route handler
        next();
        
    } catch (ex) {
        // Handle invalid/expired token
        res.status(401).json({ message: 'Invalid token.' });
    }
};
