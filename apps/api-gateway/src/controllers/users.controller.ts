import { AUTH_GRPC, PaginationQueryDto, UserRole } from '@app/common';
import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../decorators/roles.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { MicroserviceProxyService } from '../services/microservice-proxy.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersHttpController {
  constructor(
    @Inject('AUTH_PACKAGE') private readonly authClient: ClientGrpc,
    private readonly proxy: MicroserviceProxyService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all users (admin, paginated)' })
  list(@Query() query: PaginationQueryDto) {
    return this.proxy.call(
      this.authClient,
      AUTH_GRPC.SERVICE,
      AUTH_GRPC.METHODS.LIST_USERS,
      query,
    );
  }
}
