import { Router, Request, Response } from 'express';
import { ITransactionService } from '../../../core/ports/inbound/ITransactionService';
import { IAccountRepository } from '../../../core/ports/outbound/IAccountRepository';
import { authMiddleware } from './authMiddleware';
import { IAuthService } from '../../../core/ports/inbound/IAuthService';

export function createTransactionRouter(
  transactionService: ITransactionService,
  authService: IAuthService,
  accountRepository: IAccountRepository,
): Router {
  const router = Router();

  router.use(authMiddleware(authService));

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    try {
      let { fromAccountId, toAccountId, toAccountNumber, amount, currency, description } = req.body;

      if (toAccountNumber && !toAccountId) {
        const account = await accountRepository.findByAccountNumber(toAccountNumber);
        if (!account) {
          res.status(404).json({ error: 'Destination account not found', code: 'ACCOUNT_NOT_FOUND' });
          return;
        }
        toAccountId = account.id;
      }

      if (!fromAccountId || !toAccountId || amount === undefined || !currency) {
        res.status(400).json({ error: 'fromAccountId, toAccountId (or toAccountNumber), amount, and currency are required' });
        return;
      }
      const transaction = await transactionService.create(fromAccountId, toAccountId, Number(amount), currency, description || '');
      res.status(201).json(transaction);
    } catch (err: any) {
      res.status(400).json({ error: err.message, code: err.code });
    }
  });

  router.get('/', async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.query;
      if (!accountId) {
        res.status(400).json({ error: 'accountId query parameter is required' });
        return;
      }
      const transactions = await transactionService.getByAccount(accountId as string);
      res.json(transactions);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
