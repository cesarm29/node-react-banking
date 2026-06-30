import { Account } from '../../../core/domain/entities/Account';
import { AccountType } from '../../../core/domain/value-objects/AccountType';
import { Currency } from '../../../core/domain/value-objects/Currency';
import { Money } from '../../../core/domain/value-objects/Money';
import { AccountStatus } from '../../../core/domain/value-objects/AccountStatus';
import { IAccountRepository } from '../../../core/ports/outbound/IAccountRepository';
import { query } from './DatabaseConnection';

interface AccountRow {
  id: string;
  user_id: string;
  account_number: string;
  type: string;
  currency: string;
  balance_amount: number;
  balance_currency: string;
  status: string;
  created_at: Date;
}

function rowToAccount(row: AccountRow): Account {
  return new Account(
    row.id,
    row.user_id,
    row.account_number,
    row.type as AccountType,
    row.currency as Currency,
    new Money(Number(row.balance_amount), row.balance_currency as Currency),
    row.status as AccountStatus,
    row.created_at,
  );
}

export class AccountRepositoryPostgres implements IAccountRepository {
  async findById(id: string): Promise<Account | null> {
    const result = await query(
      `SELECT id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at FROM accounts WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return rowToAccount(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Account[]> {
    const result = await query(
      `SELECT id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at FROM accounts WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map(rowToAccount);
  }

  async findByAccountNumber(accountNumber: string): Promise<Account | null> {
    const result = await query(
      `SELECT id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at FROM accounts WHERE account_number = $1`,
      [accountNumber],
    );
    if (result.rows.length === 0) return null;
    return rowToAccount(result.rows[0]);
  }

  async save(account: Account): Promise<Account> {
    const result = await query(
      `INSERT INTO accounts (id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at`,
      [account.id, account.userId, account.accountNumber, account.type, account.currency, account.balance.amount, account.balance.currency, account.status, account.createdAt],
    );
    return rowToAccount(result.rows[0]);
  }

  async update(account: Account): Promise<Account> {
    const result = await query(
      `UPDATE accounts SET account_number = $1, type = $2, currency = $3, balance_amount = $4, balance_currency = $5, status = $6 WHERE id = $7 RETURNING id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at`,
      [account.accountNumber, account.type, account.currency, account.balance.amount, account.balance.currency, account.status, account.id],
    );
    return rowToAccount(result.rows[0]);
  }
}
