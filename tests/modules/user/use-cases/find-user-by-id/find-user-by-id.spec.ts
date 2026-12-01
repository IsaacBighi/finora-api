import { beforeEach, describe, expect, it } from 'vitest';
import { FindUserByIdUseCase } from '@modules/user/use-cases/find-user-by-id/find-user-by-id';
import { User } from '@modules/user/domain/entities/user';
import { Email } from '@modules/user/domain/value-objects/email';
import { UserNotFoundError } from '@modules/user/domain/errors/user-not-found.error';
import { InMemoryUserRepository } from '@tests/modules/user/in-memory/in-memory-user-repository';

describe('FindUserByIdUseCase', () => {
  let userRepository: InMemoryUserRepository;
  let sut: FindUserByIdUseCase;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    sut = new FindUserByIdUseCase(userRepository);
  });

  it('should return user data when user exists', async () => {
    const user = new User({
      id: 'user-123',
      name: 'John Doe',
      email: Email.create('john.doe@example.com'),
      hashedPassword: 'hashed_password_123',
    });

    await userRepository.save(user);

    const output = await sut.execute('user-123');

    expect(output).toEqual({
      id: 'user-123',
      name: 'John Doe',
      email: 'john.doe@example.com',
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    expect(output).not.toHaveProperty('passwordHash');
  });

  it('should throw UserNotFoundError when user does not exist', async () => {
    await expect(sut.execute('non-existent-id')).rejects.toThrow(UserNotFoundError);
  });
});
