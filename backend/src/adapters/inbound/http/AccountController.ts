import { Router, Request, Response } from 'express';
import { IAccountService } from '../../../core/ports/inbound/IAccountService';
import { authMiddleware } from './authMiddleware';
import { IAuthService } from '../../../core/ports/inbound/IAuthService';

export function createAccountRouter(accountService: IAccountService, authService: IAuthService): Router {
  const router = Router();

  router.use(authMiddleware(authService));

  router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
      const user = (req as any).user;
      const accounts = await accountService.getByUser(user.id);
      res.json(accounts);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
      const user = (req as any).user;
      const { type, currency } = req.body;
      if (!type || !currency) {
        res.status(400).json({ error: 'Type and currency are required' });
        return;
      }
      const account = await accountService.create(user.id, type, currency);
      res.status(201).json(account);
    } catch (err: any) {
      res.status(400).json({ error: err.message, code: err.code });
    }
  });

  router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    try {
      const account = await accountService.getById(req.params.id);
      res.json(account);
    } catch (err: any) {
      res.status(404).json({ error: err.message, code: err.code });
    }
  });

  router.post('/:id/freeze', async (req: Request, res: Response): Promise<void> => {
    try {
      const account = await accountService.freeze(req.params.id);
      res.json(account);
    } catch (err: any) {
      res.status(400).json({ error: err.message, code: err.code });
    }
  });

  router.post('/:id/close', async (req: Request, res: Response): Promise<void> => {
    try {
      const account = await accountService.close(req.params.id);
      res.json(account);
    } catch (err: any) {
      res.status(400).json({ error: err.message, code: err.code });
    }
  });

  return router;
}
