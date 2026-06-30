import { Transaction, TransactionStatus } from '../../../core/domain/entities/Transaction';
import { Money } from '../../../core/domain/value-objects/Money';
import { Currency } from '../../../core/domain/value-objects/Currency';
import { TransactionType } from '../../../core/domain/value-objects/TransactionType';
import { ITransactionRepository } from '../../../core/ports/outbound/ITransactionRepository';
import { query } from './DatabaseConnection';

interface TransactionRow {
  id: string;
  from_account_id: string;
  to_account_id: string;
  amount: number;
  currency: string;
  type: string;
  description: string;
  status: string;
  created_at: Date;
}

function rowToTransaction(row: TransactionRow): Transaction {
  return new Transaction(
    row.id,
    row.from_account_id,
    row.to_account_id,
    new Money(Number(row.amount), row.currency as Currency),
    row.type as TransactionType,
    row.description,
    row.status as TransactionStatus,
    row.created_at,
  );
}

export class TransactionRepositoryPostgres implements ITransactionRepository {
  async findById(id: string): Promise<Transaction | null> {
    const result = await query(
      `SELECT id, from_account_id, to_account_id, amount, currency, type, description, status, created_at FROM transactions WHERE id = $1`,
      [id],
    );
    if (result.rows.length === 0) return null;
    return rowToTransaction(result.rows[0]);
  }

  async findByAccountId(accountId: string): Promise<Transaction[]> {
    const result = await query(
      `SELECT id, from_account_id, to_account_id, amount, currency, type, description, status, created_at FROM transactions WHERE from_account_id = $1 OR to_account_id = $1 ORDER BY created_at DESC`,
      [accountId],
    );
    return result.rows.map(rowToTransaction);
  }

  async save(transaction: Transaction): Promise<Transaction> {
    const result = await query(
      `INSERT INTO transactions (id, from_account_id, to_account_id, amount, currency, type, description, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, from_account_id, to_account_id, amount, currency, type, description, status, created_at`,
      [transaction.id, transaction.fromAccountId, transaction.toAccountId, transaction.amount.amount, transaction.amount.currency, transaction.type, transaction.description, transaction.status, transaction.createdAt],
    );
    return rowToTransaction(result.rows[0]);
  }

  async update(transaction: Transaction): Promise<Transaction> {
    const result = await query(
      `UPDATE transactions SET status = $1 WHERE id = $2 RETURNING id, from_account_id, to_account_id, amount, currency, type, description, status, created_at`,
      [transaction.status, transaction.id],
    );
    return rowToTransaction(result.rows[0]);
  }
}
