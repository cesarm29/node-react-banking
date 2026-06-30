import { Request, Response, NextFunction } from 'express';
import { IAuthService } from '../../../core/ports/inbound/IAuthService';

export function authMiddleware(authService: IAuthService) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'No token provided' });
        return;
      }

      const token = authHeader.split(' ')[1];
      const user = await authService.validateToken(token);
      (req as any).user = user;
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}
