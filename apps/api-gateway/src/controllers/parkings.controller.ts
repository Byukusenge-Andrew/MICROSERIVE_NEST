import { PARKING_GRPC, UserRole } from '@app/common';
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../decorators/roles.decorator';
import {
  CreateParkingRequestDto,
  ListParkingQueryDto,
} from '../dto/parking.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { MicroserviceProxyService } from '../services/microservice-proxy.service';

@ApiTags('Parkings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parkings')
export class ParkingsHttpController {
  constructor(
    @Inject('PARKING_PACKAGE') private readonly parkingClient: ClientGrpc,
    private readonly proxy: MicroserviceProxyService,
  ) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Register a new parking lot (admin)' })
  create(@Body() dto: CreateParkingRequestDto) {
    return this.proxy.call(
      this.parkingClient,
      PARKING_GRPC.SERVICE,
      PARKING_GRPC.METHODS.CREATE,
      dto,
    );
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({
    summary: 'List parkings with available spaces and fees (paginated)',
  })
  findAll(@Query() query: ListParkingQueryDto) {
    return this.proxy.call(
      this.parkingClient,
      PARKING_GRPC.SERVICE,
      PARKING_GRPC.METHODS.FIND_ALL,
      query,
    );
  }

  @Get(':code')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'Get parking details by code' })
  findByCode(@Param('code') code: string) {
    return this.proxy.call(
      this.parkingClient,
      PARKING_GRPC.SERVICE,
      PARKING_GRPC.METHODS.FIND_BY_CODE,
      { code },
    );
  }
}
