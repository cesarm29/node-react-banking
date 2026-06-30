import { AccountType } from '../value-objects/AccountType';
import { Currency } from '../value-objects/Currency';
import { Money } from '../value-objects/Money';
import { AccountStatus } from '../value-objects/AccountStatus';

export class Account {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public accountNumber: string,
    public type: AccountType,
    public currency: Currency,
    public balance: Money,
    public status: AccountStatus,
    public readonly createdAt: Date,
  ) {}
}
