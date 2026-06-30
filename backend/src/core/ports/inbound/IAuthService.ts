import { BankUser } from '../../domain/entities/BankUser';

export interface AuthResult {
  user: Omit<BankUser, 'passwordHash'>;
  token: string;
}

export interface IAuthService {
  register(name: string, email: string, password: string): Promise<AuthResult>;
  login(email: string, password: string): Promise<AuthResult>;
  validateToken(token: string): Promise<BankUser>;
}
