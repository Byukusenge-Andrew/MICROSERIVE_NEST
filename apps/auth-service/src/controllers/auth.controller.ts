import { mapDates } from '@app/common';
import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { ListUsersDto } from '../dto/list-users.dto';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { User } from '../entities/user.entity';
import { AuthService } from '../services/auth.service';
import { UsersService } from '../services/users.service';

@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @GrpcMethod('AuthService', 'Register')
  async register(dto: RegisterDto) {
    try {
      const result = await this.authService.register(dto);
      return {
        user: this.toUserMessage(result.user as User),
        accessToken: result.accessToken,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('AuthService', 'Login')
  async login(dto: LoginDto) {
    try {
      const result = await this.authService.login(dto);
      return {
        user: this.toUserMessage(result.user as User),
        accessToken: result.accessToken,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('AuthService', 'ValidateUser')
  async validateUser(payload: { sub: string; email: string; role: string }) {
    try {
      const user = await this.authService.validateUser({
        sub: payload.sub,
        email: payload.email,
        role: payload.role as never,
      });
      return this.toUserMessage(user as User);
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('AuthService', 'FindUserById')
  async findById(payload: { id: string }) {
    try {
      const user = await this.usersService.findById(payload.id);
      return this.toUserMessage(user);
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('AuthService', 'ListUsers')
  async listUsers(dto: ListUsersDto) {
    try {
      const result = await this.usersService.findAllPaginated(
        dto.page ?? 1,
        dto.limit ?? 10,
      );
      return {
        data: result.data.map((u) => this.toUserMessage(u as User)),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  private toUserMessage(user: User | Omit<User, 'password'>) {
    return mapDates(
      {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      ['createdAt', 'updatedAt'],
    );
  }

  private toRpcException(error: unknown): RpcException {
    if (error instanceof RpcException) return error;
    const err = error as { status?: number; message?: string | string[] };
    const status = err.status ?? 500;
    const message = err.message ?? 'Internal server error';
    this.logger.error(`gRPC error: ${JSON.stringify(message)}`);
    return new RpcException({ statusCode: status, message });
  }
}
