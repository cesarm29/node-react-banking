import { v4 as uuidv4 } from 'uuid';
import { Account } from '../domain/entities/Account';
import { AccountType } from '../domain/value-objects/AccountType';
import { Currency } from '../domain/value-objects/Currency';
import { Money } from '../domain/value-objects/Money';
import { AccountStatus } from '../domain/value-objects/AccountStatus';
import { IAccountService } from '../ports/inbound/IAccountService';
import { IAccountRepository } from '../ports/outbound/IAccountRepository';
import { DomainException } from '../domain/exceptions/DomainException';

function generateAccountNumber(): string {
  let num = '';
  for (let i = 0; i < 10; i++) {
    num += Math.floor(Math.random() * 10).toString();
  }
  return num;
}

export class AccountService implements IAccountService {
  constructor(private readonly accountRepository: IAccountRepository) {}

  async create(userId: string, type: AccountType, currency: Currency): Promise<Account> {
    let accountNumber = generateAccountNumber();
    let existing = await this.accountRepository.findByAccountNumber(accountNumber);
    while (existing) {
      accountNumber = generateAccountNumber();
      existing = await this.accountRepository.findByAccountNumber(accountNumber);
    }

    const initialBalance = new Money(0, currency);
    const account = new Account(
      uuidv4(),
      userId,
      accountNumber,
      type,
      currency,
      initialBalance,
      AccountStatus.ACTIVE,
      new Date(),
    );

    return this.accountRepository.save(account);
  }

  async getByUser(userId: string): Promise<Account[]> {
    return this.accountRepository.findByUserId(userId);
  }

  async getById(id: string): Promise<Account> {
    const account = await this.accountRepository.findById(id);
    if (!account) {
      throw new DomainException('Account not found', 'ACCOUNT_NOT_FOUND');
    }
    return account;
  }

  async getBalance(id: string): Promise<Money> {
    const account = await this.getById(id);
    return account.balance;
  }

  async freeze(id: string): Promise<Account> {
    const account = await this.getById(id);
    if (account.status === AccountStatus.CLOSED) {
      throw new DomainException('Cannot freeze a closed account', 'ACCOUNT_CLOSED');
    }
    account.status = AccountStatus.FROZEN;
    return this.accountRepository.update(account);
  }

  async close(id: string): Promise<Account> {
    const account = await this.getById(id);
    if (account.status === AccountStatus.FROZEN) {
      throw new DomainException('Cannot close a frozen account. Unfreeze first.', 'ACCOUNT_FROZEN');
    }
    if (account.status === AccountStatus.CLOSED) {
      throw new DomainException('Account already closed', 'ACCOUNT_ALREADY_CLOSED');
    }
    account.status = AccountStatus.CLOSED;
    return this.accountRepository.update(account);
  }
}
