import { UserRepositoryPostgres } from '../outbound/persistence/UserRepositoryPostgres';
import { AccountRepositoryPostgres } from '../outbound/persistence/AccountRepositoryPostgres';
import { TransactionRepositoryPostgres } from '../outbound/persistence/TransactionRepositoryPostgres';
import { AuthService } from '../../core/services/AuthService';
import { AccountService } from '../../core/services/AccountService';
import { TransactionService } from '../../core/services/TransactionService';
import { IUserRepository } from '../../core/ports/outbound/IUserRepository';
import { IAccountRepository } from '../../core/ports/outbound/IAccountRepository';
import { ITransactionRepository } from '../../core/ports/outbound/ITransactionRepository';
import { IAuthService } from '../../core/ports/inbound/IAuthService';
import { IAccountService } from '../../core/ports/inbound/IAccountService';
import { ITransactionService } from '../../core/ports/inbound/ITransactionService';

export interface Container {
  userRepository: IUserRepository;
  accountRepository: IAccountRepository;
  transactionRepository: ITransactionRepository;
  authService: IAuthService;
  accountService: IAccountService;
  transactionService: ITransactionService;
}

export function createContainer(): Container {
  const userRepository: IUserRepository = new UserRepositoryPostgres();
  const accountRepository: IAccountRepository = new AccountRepositoryPostgres();
  const transactionRepository: ITransactionRepository = new TransactionRepositoryPostgres();

  const authService: IAuthService = new AuthService(userRepository);
  const accountService: IAccountService = new AccountService(accountRepository);
  const transactionService: ITransactionService = new TransactionService(transactionRepository, accountRepository);

  return {
    userRepository,
    accountRepository,
    transactionRepository,
    authService,
    accountService,
    transactionService,
  };
}
