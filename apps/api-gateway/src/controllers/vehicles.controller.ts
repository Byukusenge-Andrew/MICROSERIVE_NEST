import { UserRole, VEHICLE_GRPC } from '@app/common';
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../decorators/roles.decorator';
import {
  CarEntryRequestDto,
  CarExitRequestDto,
  ListActiveVehiclesQueryDto,
} from '../dto/vehicle.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { MicroserviceProxyService } from '../services/microservice-proxy.service';

@ApiTags('Vehicles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('vehicles')
export class VehiclesHttpController {
  constructor(
    @Inject('VEHICLE_PACKAGE') private readonly vehicleClient: ClientGrpc,
    private readonly proxy: MicroserviceProxyService,
  ) {}

  @Post('entry')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'Register car entry and generate parking ticket' })
  entry(@Body() dto: CarEntryRequestDto) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.REGISTER_ENTRY,
      dto,
    );
  }

  @Patch(':id/exit')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({
    summary: 'Register car exit, generate bill, update vacant spaces',
  })
  exit(@Param('id') id: string, @Body() dto: CarExitRequestDto) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.REGISTER_EXIT,
      { id, ...dto },
    );
  }

  @Get('active')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'List currently parked vehicles (paginated)' })
  listActive(@Query() query: ListActiveVehiclesQueryDto) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.LIST_ACTIVE,
      query,
    );
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'Get car entry record by ID' })
  findById(@Param('id') id: string) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.FIND_BY_ID,
      { id },
    );
  }

  @Get(':id/ticket')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'Get parking ticket for an entry' })
  getTicket(@Param('id') id: string) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.GET_TICKET,
      { id },
    );
  }

  @Get(':id/bill')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({ summary: 'Get bill after vehicle has exited' })
  getBill(@Param('id') id: string) {
    return this.proxy.call(
      this.vehicleClient,
      VEHICLE_GRPC.SERVICE,
      VEHICLE_GRPC.METHODS.GET_BILL,
      { id },
    );
  }
}
