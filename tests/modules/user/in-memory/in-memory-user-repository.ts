import { User } from '@/modules/user/domain/entities/user';
import { IUserRepository } from '@/modules/user/domain/repository/user-repository';

export class InMemoryUserRepository implements IUserRepository {
  public users: User[] = [];

  async save(user: User): Promise<User> {
    this.users.push(user);
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find(u => u.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find(u => u.email === email) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.users = this.users.filter(u => u.id !== id);
  }
}
