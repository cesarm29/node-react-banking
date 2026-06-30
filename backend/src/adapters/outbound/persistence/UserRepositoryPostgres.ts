import { BankUser } from '../../../core/domain/entities/BankUser';
import { IUserRepository } from '../../../core/ports/outbound/IUserRepository';
import { query } from './DatabaseConnection';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
}

function rowToUser(row: UserRow): BankUser {
  return new BankUser(row.id, row.name, row.email, row.password_hash, row.created_at);
}

export class UserRepositoryPostgres implements IUserRepository {
  async findByEmail(email: string): Promise<BankUser | null> {
    const result = await query('SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return null;
    return rowToUser(result.rows[0]);
  }

  async findById(id: string): Promise<BankUser | null> {
    const result = await query('SELECT id, name, email, password_hash, created_at FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return rowToUser(result.rows[0]);
  }

  async save(user: BankUser): Promise<BankUser> {
    const result = await query(
      `INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, password_hash, created_at`,
      [user.id, user.name, user.email, user.passwordHash, user.createdAt],
    );
    return rowToUser(result.rows[0]);
  }

  async update(user: BankUser): Promise<BankUser> {
    const result = await query(
      `UPDATE users SET name = $1, email = $2, password_hash = $3 WHERE id = $4 RETURNING id, name, email, password_hash, created_at`,
      [user.name, user.email, user.passwordHash, user.id],
    );
    return rowToUser(result.rows[0]);
  }
}
