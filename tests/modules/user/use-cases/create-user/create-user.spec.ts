import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateUserUseCase } from '@modules/user/use-cases/create-user/create-user';
import { IPasswordHasher } from '@modules/user/application/ports/password-hasher';
import { IIdGenerator } from '@modules/user/application/ports/id-generator';
import { EmailAlreadyInUseError } from '@/modules/user/domain/errors/email-already-in-use.error';
import { InvalidEmailError } from '@modules/user/domain/errors/invalid-email.error';
import { EmptyNameError } from '@modules/user/domain/errors/empty-name.error';
import { InMemoryUserRepository } from '@tests/modules/user/in-memory/in-memory-user-repository';

describe('CreateUserUseCase', () => {
  let userRepository: InMemoryUserRepository;
  let passwordHasher: IPasswordHasher;
  let idGenerator: IIdGenerator;
  let sut: CreateUserUseCase;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();

    passwordHasher = {
      hash: vi.fn(async (plain: string) => `hashed_${plain}`),
      compare: vi.fn(async (plain: string, hashed: string) => hashed === `hashed_${plain}`),
    };

    idGenerator = {
      generate: vi.fn(() => 'generated-uuid-123'),
    };

    sut = new CreateUserUseCase(userRepository, passwordHasher, idGenerator);
  });

  it('should create and persist a new user with hashed password', async () => {
    const output = await sut.execute({
      name: 'John Doe',
      email: 'John.Doe@Example.com',
      password: 'plain_password_123',
    });

    expect(output).toEqual({
      id: 'generated-uuid-123',
      name: 'John Doe',
      email: 'john.doe@example.com',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });

    expect(passwordHasher.hash).toHaveBeenCalledWith('plain_password_123');
    expect(idGenerator.generate).toHaveBeenCalledOnce();
    expect(userRepository.users).toHaveLength(1);
    expect(userRepository.users[0].passwordHash).toBe('hashed_plain_password_123');
  });

  it('should throw EmailAlreadyInUseError when email is already registered', async () => {
    await sut.execute({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    });

    await expect(
      sut.execute({
        name: 'Jane Doe',
        email: 'JOHN@example.com',
        password: 'anotherpassword',
      }),
    ).rejects.toThrow(EmailAlreadyInUseError);

    expect(userRepository.users).toHaveLength(1);
  });

  it('should throw InvalidEmailError when email format is invalid', async () => {
    await expect(
      sut.execute({
        name: 'John Doe',
        email: 'invalid-email',
        password: 'password123',
      }),
    ).rejects.toThrow(InvalidEmailError);

    expect(userRepository.users).toHaveLength(0);
  });

  it('should throw EmptyNameError when name is empty', async () => {
    await expect(
      sut.execute({
        name: '   ',
        email: 'john@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(EmptyNameError);

    expect(userRepository.users).toHaveLength(0);
  });
});
