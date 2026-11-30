import { IIdGenerator } from '@modules/user/application/ports/id-generator';
import { IPasswordHasher } from '@modules/user/application/ports/password-hasher';
import { User } from '@modules/user/domain/entities/user';
import { IUserRepository } from '@modules/user/domain/repository/user-repository';
import { Email } from '@modules/user/domain/value-objects/email';
import { EmailAlreadyInUseError } from '@/modules/user/domain/errors/email-already-in-use.error';
import { CreateUserInputDto } from './dto/create-user.input.dto';
import { CreateUserOutputDto } from './dto/create-user.output.dto';

export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateUserInputDto): Promise<CreateUserOutputDto> {
    const email = Email.create(input.email);

    const existingUser = await this.userRepository.findByEmail(email.value);

    if (existingUser) {
      throw new EmailAlreadyInUseError();
    }

    const hashedPassword = await this.passwordHasher.hash(input.password);

    const user = new User({
      id: this.idGenerator.generate(),
      name: input.name,
      email,
      hashedPassword,
    });

    await this.userRepository.save(user);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
