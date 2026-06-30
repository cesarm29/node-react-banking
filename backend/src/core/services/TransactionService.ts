import { v4 as uuidv4 } from 'uuid';
import { Transaction, TransactionStatus } from '../domain/entities/Transaction';
import { Money } from '../domain/value-objects/Money';
import { Currency } from '../domain/value-objects/Currency';
import { TransactionType } from '../domain/value-objects/TransactionType';
import { AccountStatus } from '../domain/value-objects/AccountStatus';
import { ITransactionService } from '../ports/inbound/ITransactionService';
import { ITransactionRepository } from '../ports/outbound/ITransactionRepository';
import { IAccountRepository } from '../ports/outbound/IAccountRepository';
import { DomainException } from '../domain/exceptions/DomainException';

export class TransactionService implements ITransactionService {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly accountRepository: IAccountRepository,
  ) {}

  async create(
    fromAccountId: string,
    toAccountId: string,
    amount: number,
    currency: Currency,
    description: string,
  ): Promise<Transaction> {
    const fromAccount = await this.accountRepository.findById(fromAccountId);
    if (!fromAccount) {
      throw new DomainException('Source account not found', 'ACCOUNT_NOT_FOUND');
    }
    if (fromAccount.status !== AccountStatus.ACTIVE) {
      throw new DomainException('Source account is not active', 'ACCOUNT_NOT_ACTIVE');
    }

    const toAccount = await this.accountRepository.findById(toAccountId);
    if (!toAccount) {
      throw new DomainException('Destination account not found', 'ACCOUNT_NOT_FOUND');
    }
    if (toAccount.status !== AccountStatus.ACTIVE) {
      throw new DomainException('Destination account is not active', 'ACCOUNT_NOT_ACTIVE');
    }

    if (fromAccount.currency !== toAccount.currency) {
      throw new DomainException('Accounts must have same currency', 'CURRENCY_MISMATCH');
    }

    const transferAmount = new Money(amount, currency as Currency);

    if (fromAccount.balance.isLessThan(transferAmount)) {
      throw new DomainException('Insufficient balance', 'INSUFFICIENT_BALANCE');
    }

    const transaction = new Transaction(
      uuidv4(),
      fromAccountId,
      toAccountId,
      transferAmount,
      TransactionType.TRANSFER,
      description,
      'COMPLETED',
      new Date(),
    );

    fromAccount.balance = fromAccount.balance.subtract(transferAmount);
    toAccount.balance = toAccount.balance.add(transferAmount);

    await this.accountRepository.update(fromAccount);
    await this.accountRepository.update(toAccount);

    return this.transactionRepository.save(transaction);
  }

  async getByAccount(accountId: string): Promise<Transaction[]> {
    return this.transactionRepository.findByAccountId(accountId);
  }

  async getById(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findById(id);
    if (!transaction) {
      throw new DomainException('Transaction not found', 'TRANSACTION_NOT_FOUND');
    }
    return transaction;
  }
}
