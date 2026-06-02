import { AUTH_GRPC } from '@app/common';
import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginRequestDto, RegisterRequestDto } from '../dto/auth.dto';
import { MicroserviceProxyService } from '../services/microservice-proxy.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthHttpController {
  constructor(
    @Inject('AUTH_PACKAGE') private readonly authClient: ClientGrpc,
    private readonly proxy: MicroserviceProxyService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user (signup)' })
  register(@Body() dto: RegisterRequestDto) {
    return this.proxy.call(
      this.authClient,
      AUTH_GRPC.SERVICE,
      AUTH_GRPC.METHODS.REGISTER,
      dto,
    );
  }

  @Post('login')
  @ApiOperation({ summary: 'Login and receive JWT access token' })
  login(@Body() dto: LoginRequestDto) {
    return this.proxy.call(
      this.authClient,
      AUTH_GRPC.SERVICE,
      AUTH_GRPC.METHODS.LOGIN,
      dto,
    );
  }
}
