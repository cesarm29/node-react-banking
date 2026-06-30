import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { BankUser } from '../domain/entities/BankUser';
import { IAuthService, AuthResult } from '../ports/inbound/IAuthService';
import { IUserRepository } from '../ports/outbound/IUserRepository';
import { DomainException } from '../domain/exceptions/DomainException';

const JWT_SECRET = process.env.JWT_SECRET || 'banking-secret-key-change-in-production';
const SALT_ROUNDS = 10;

export class AuthService implements IAuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(name: string, email: string, password: string): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new DomainException('Email already registered', 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new BankUser(uuidv4(), name, email, passwordHash, new Date());
    const saved = await this.userRepository.save(user);

    const token = jwt.sign({ userId: saved.id, email: saved.email }, JWT_SECRET, { expiresIn: '24h' });

    const { passwordHash: _, ...userWithoutPassword } = saved;
    return { user: userWithoutPassword, token };
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new DomainException('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new DomainException('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  async validateToken(token: string): Promise<BankUser> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new DomainException('User not found', 'USER_NOT_FOUND');
      }
      return user;
    } catch (err) {
      if (err instanceof DomainException) throw err;
      throw new DomainException('Invalid or expired token', 'INVALID_TOKEN');
    }
  }
}
