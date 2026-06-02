import { PaginatedResponseDto, UserRole } from '@app/common';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { RegisterDto } from '../dto/register.dto';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: RegisterDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email.toLowerCase(),
      password: hashedPassword,
      role: dto.role ?? UserRole.PARKING_ATTENDANT,
    });
    const saved = await this.userRepository.save(user);
    this.logger.log(`User registered: ${saved.email} (${saved.role})`);
    return saved;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email: email.toLowerCase() },
      select: ['id', 'firstName', 'lastName', 'email', 'password', 'role'],
    });
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async findAllPaginated(
    page: number,
    limit: number,
  ): Promise<PaginatedResponseDto<Omit<User, 'password'>>> {
    const [users, total] = await this.userRepository.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    const data = users.map(({ password: _, ...rest }) => rest);
    return new PaginatedResponseDto(data, total, page, limit);
  }

  sanitize(user: User): Omit<User, 'password'> {
    const { password: _, ...safe } = user;
    return safe;
  }
}
