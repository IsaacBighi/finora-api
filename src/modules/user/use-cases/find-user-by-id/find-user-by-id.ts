import { IUserRepository } from '@modules/user/domain/repository/user-repository';
import { UserNotFoundError } from '@modules/user/domain/errors/user-not-found.error';
import { FindUserByIdOutputDto } from './dto/find-user-by-id.output.dto';

export class FindUserByIdUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(id: string): Promise<FindUserByIdOutputDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new UserNotFoundError();
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
