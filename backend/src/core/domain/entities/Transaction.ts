import { Money } from '../value-objects/Money';
import { TransactionType } from '../value-objects/TransactionType';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export class Transaction {
  constructor(
    public readonly id: string,
    public readonly fromAccountId: string,
    public readonly toAccountId: string,
    public amount: Money,
    public type: TransactionType,
    public description: string,
    public status: TransactionStatus,
    public readonly createdAt: Date,
  ) {}
}
