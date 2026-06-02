import { mapDates } from '@app/common';
import { Controller, Logger } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { CreateParkingDto } from '../dto/create-parking.dto';
import { ListParkingDto } from '../dto/list-parking.dto';
import { Parking } from '../entities/parking.entity';
import { ParkingService } from '../services/parking.service';

@Controller()
export class ParkingController {
  private readonly logger = new Logger(ParkingController.name);

  constructor(private readonly parkingService: ParkingService) {}

  @GrpcMethod('ParkingService', 'Create')
  async create(dto: CreateParkingDto) {
    try {
      return this.toParkingMessage(await this.parkingService.create(dto));
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ParkingService', 'FindAll')
  async findAll(dto: ListParkingDto) {
    try {
      const result = await this.parkingService.findAllPaginated(
        dto.page ?? 1,
        dto.limit ?? 10,
        dto.location,
      );
      return {
        data: result.data.map((p) => this.toParkingMessage(p)),
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      };
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ParkingService', 'FindByCode')
  async findByCode(payload: { code: string }) {
    try {
      return this.toParkingMessage(
        await this.parkingService.findByCode(payload.code),
      );
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ParkingService', 'DecrementSpace')
  async decrement(payload: { code: string }) {
    try {
      return this.toParkingMessage(
        await this.parkingService.decrementAvailableSpace(payload.code),
      );
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  @GrpcMethod('ParkingService', 'IncrementSpace')
  async increment(payload: { code: string }) {
    try {
      return this.toParkingMessage(
        await this.parkingService.incrementAvailableSpace(payload.code),
      );
    } catch (error) {
      throw this.toRpcException(error);
    }
  }

  private toParkingMessage(parking: Parking) {
    return mapDates(
      {
        id: parking.id,
        code: parking.code,
        parkingName: parking.parkingName,
        totalSpaces: parking.totalSpaces,
        availableSpaces: parking.availableSpaces,
        location: parking.location,
        feePerHour: parking.feePerHour,
        createdAt: parking.createdAt,
        updatedAt: parking.updatedAt,
      },
      ['createdAt', 'updatedAt'],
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
