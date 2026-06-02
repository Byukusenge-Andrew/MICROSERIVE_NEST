import { toIso } from '@app/common';
import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { DateRangeReportDto } from '../dto/date-range-report.dto';
import { CarEntry } from '../entities/car-entry.entity';
import { ReportService } from '../services/report.service';

@Controller()
export class ReportController {
  private readonly logger = new Logger(ReportController.name);

  constructor(private readonly reportService: ReportService) {}

  @GrpcMethod('ReportService', 'OutgoingReport')
  async outgoing(dto: DateRangeReportDto) {
    try {
      const result = await this.reportService.outgoingReport(dto);
      return {
        data: result.data.map((e) => this.toReportItem(e)),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        summary: result.summary,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ReportService', 'IncomingReport')
  async incoming(dto: DateRangeReportDto) {
    try {
      const result = await this.reportService.incomingReport(dto);
      return {
        data: result.data.map((e) => this.toReportItem(e)),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        summary: result.summary,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ReportService', 'CarsByLocation')
  async carsByLocation() {
    try {
      const locations = await this.reportService.carsByLocation();
      return { locations };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  private toReportItem(entry: CarEntry) {
    return {
      id: entry.id,
      plateNumber: entry.plateNumber,
      parkingCode: entry.parkingCode,
      ticketNumber: entry.ticketNumber,
      entryDateTime: toIso(entry.entryDateTime),
      exitDateTime: toIso(entry.exitDateTime),
      chargedAmount: entry.chargedAmount,
    };
  }

  private toRpcException(error: unknown): RpcException {
    const err = error as { status?: number; message?: string | string[] };
    return new RpcException({
      statusCode: err.status ?? 500,
      message: err.message ?? 'Internal server error',
    });
  }
}
