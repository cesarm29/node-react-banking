import { Router, Request, Response } from 'express';
import { IAuthService } from '../../../core/ports/inbound/IAuthService';

export function createAuthRouter(authService: IAuthService): Router {
  const router = Router();

  router.post('/register', async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email, and password are required' });
        return;
      }
      const result = await authService.register(name, email, password);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message, code: err.code });
    }
  });

  router.post('/login', async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }
      const result = await authService.login(email, password);
      res.json(result);
    } catch (err: any) {
      res.status(401).json({ error: err.message, code: err.code });
    }
  });

  router.post('/validate', async (req: Request, res: Response): Promise<void> => {
    try {
      const { token } = req.body;
      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }
      const user = await authService.validateToken(token);
      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json({ valid: true, user: userWithoutPassword });
    } catch (err: any) {
      res.status(401).json({ error: err.message, code: err.code });
    }
  });

  return router;
}
