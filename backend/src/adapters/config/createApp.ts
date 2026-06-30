import express from 'express';
import cors from 'cors';
import { createAuthRouter } from '../inbound/http/AuthController';
import { createAccountRouter } from '../inbound/http/AccountController';
import { createTransactionRouter } from '../inbound/http/TransactionController';
import { Container } from './DependencyInjection';
import { query } from '../outbound/persistence/DatabaseConnection';

async function createTables(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS accounts (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id),
      account_number VARCHAR(10) UNIQUE NOT NULL,
      type VARCHAR(20) NOT NULL,
      currency VARCHAR(3) NOT NULL,
      balance_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
      balance_currency VARCHAR(3) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id UUID PRIMARY KEY,
      from_account_id UUID NOT NULL REFERENCES accounts(id),
      to_account_id UUID NOT NULL REFERENCES accounts(id),
      amount NUMERIC(15, 2) NOT NULL,
      currency VARCHAR(3) NOT NULL,
      type VARCHAR(20) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createApp(container: Container) {
  await createTables();

  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', createAuthRouter(container.authService));
  app.use('/api/accounts', createAccountRouter(container.accountService, container.authService));
  app.use('/api/transactions', createTransactionRouter(container.transactionService, container.authService, container.accountRepository));

  return app;
}
