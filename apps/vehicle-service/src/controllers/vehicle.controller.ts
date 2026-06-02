import { mapDates, toIso } from '@app/common';
import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { CarEntryDto } from '../dto/car-entry.dto';
import { CarExitDto } from '../dto/car-exit.dto';
import { CarEntry } from '../entities/car-entry.entity';
import { VehicleService } from '../services/vehicle.service';

@Controller()
export class VehicleController {
  private readonly logger = new Logger(VehicleController.name);

  constructor(private readonly vehicleService: VehicleService) {}

  @GrpcMethod('VehicleService', 'RegisterEntry')
  async entry(dto: CarEntryDto) {
    try {
      const result = await this.vehicleService.registerEntry(dto);
      return {
        entry: this.toCarEntryMessage(result.entry),
        ticket: {
          ...result.ticket,
          entryDateTime: toIso(result.ticket.entryDateTime),
        },
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('VehicleService', 'RegisterExit')
  async exit(dto: CarExitDto) {
    try {
      const result = await this.vehicleService.registerExit(dto);
      return {
        entry: this.toCarEntryMessage(result.entry),
        bill: {
          ...result.bill,
          entryDateTime: toIso(result.bill.entryDateTime),
          exitDateTime: toIso(result.bill.exitDateTime),
        },
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('VehicleService', 'GetTicket')
  async getTicket(payload: { id: string }) {
    try {
      const ticket = await this.vehicleService.getTicket(payload.id);
      return {
        ...ticket,
        entryDateTime: toIso(ticket.entryDateTime),
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('VehicleService', 'GetBill')
  async getBill(payload: { id: string }) {
    try {
      const bill = await this.vehicleService.getBill(payload.id);
      return {
        ...bill,
        entryDateTime: toIso(bill.entryDateTime),
        exitDateTime: toIso(bill.exitDateTime),
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('VehicleService', 'FindById')
  async findById(payload: { id: string }) {
    try {
      return this.toCarEntryMessage(
        await this.vehicleService.findById(payload.id),
      );
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('VehicleService', 'ListActive')
  async listActive(payload: {
    page?: number;
    limit?: number;
    parkingCode?: string;
  }) {
    try {
      const result = await this.vehicleService.listActivePaginated(
        payload.page ?? 1,
        payload.limit ?? 10,
        payload.parkingCode,
      );
      return {
        data: result.data.map((e) => this.toCarEntryMessage(e)),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  private toCarEntryMessage(entry: CarEntry) {
    return mapDates(
      {
        id: entry.id,
        plateNumber: entry.plateNumber,
        parkingCode: entry.parkingCode,
        ticketNumber: entry.ticketNumber,
        entryDateTime: entry.entryDateTime,
        exitDateTime: entry.exitDateTime,
        chargedAmount: entry.chargedAmount,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      },
      ['entryDateTime', 'exitDateTime', 'createdAt', 'updatedAt'],
    );
  }

  private toRpcException(error: unknown): RpcException {
    const err = error as { status?: number; message?: string | string[] };
    return new RpcException({
      statusCode: err.status ?? 500,
      message: err.message ?? 'Internal server error',
    });
  }
}
