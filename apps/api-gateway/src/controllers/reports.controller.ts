import { REPORT_GRPC, UserRole } from '@app/common';
import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../decorators/roles.decorator';
import { ReportQueryDto } from '../dto/report.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { MicroserviceProxyService } from '../services/microservice-proxy.service';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsHttpController {
  constructor(
    @Inject('REPORT_PACKAGE') private readonly reportClient: ClientGrpc,
    private readonly proxy: MicroserviceProxyService,
  ) {}

  @Get('outgoing')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({
    summary:
      'Outgoing cars report with total amount charged between two datetimes',
  })
  outgoing(@Query() query: ReportQueryDto) {
    return this.proxy.call(
      this.reportClient,
      REPORT_GRPC.SERVICE,
      REPORT_GRPC.METHODS.OUTGOING_REPORT,
      query,
    );
  }

  @Get('incoming')
  @Roles(UserRole.ADMIN, UserRole.PARKING_ATTENDANT)
  @ApiOperation({
    summary: 'Incoming cars report between two datetimes',
  })
  incoming(@Query() query: ReportQueryDto) {
    return this.proxy.call(
      this.reportClient,
      REPORT_GRPC.SERVICE,
      REPORT_GRPC.METHODS.INCOMING_REPORT,
      query,
    );
  }

  @Get('cars-by-location')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Number of cars entered per parking location (real-time snapshot)',
  })
  carsByLocation() {
    return this.proxy.call(
      this.reportClient,
      REPORT_GRPC.SERVICE,
      REPORT_GRPC.METHODS.CARS_BY_LOCATION,
      {},
    );
  }
}
