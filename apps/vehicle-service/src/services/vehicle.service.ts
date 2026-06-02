import { PaginatedResponseDto } from '@app/common';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  ParkingGrpcClient,
  ParkingInfo,
} from '../clients/parking-grpc.client';
import { CarEntryDto } from '../dto/car-entry.dto';
import { CarExitDto } from '../dto/car-exit.dto';
import { CarEntry } from '../entities/car-entry.entity';

@Injectable()
export class VehicleService {
  private readonly logger = new Logger(VehicleService.name);

  constructor(
    @InjectRepository(CarEntry)
    private readonly carEntryRepository: Repository<CarEntry>,
    private readonly parkingClient: ParkingGrpcClient,
  ) {}

  async registerEntry(dto: CarEntryDto) {
    const parkingCode = dto.parkingCode.toUpperCase();
    const parking = await this.getParking(parkingCode);

    const activeEntry = await this.carEntryRepository.findOne({
      where: {
        plateNumber: dto.plateNumber.toUpperCase(),
        parkingCode,
        exitDateTime: IsNull(),
      },
    });
    if (activeEntry) {
      throw new BadRequestException(
        `Vehicle ${dto.plateNumber} is already parked at ${parkingCode}`,
      );
    }

    await this.parkingClient.decrementSpace(parkingCode);

    const ticketNumber = `XZW-${parkingCode}-${Date.now().toString(36).toUpperCase()}`;
    const entry = this.carEntryRepository.create({
      plateNumber: dto.plateNumber.toUpperCase(),
      parkingCode,
      ticketNumber,
      entryDateTime: dto.entryDateTime
        ? new Date(dto.entryDateTime)
        : new Date(),
      exitDateTime: null,
      chargedAmount: 0,
    });
    const saved = await this.carEntryRepository.save(entry);
    this.logger.log(
      `Car entry: ${saved.plateNumber} at ${parkingCode}, ticket ${ticketNumber}`,
    );

    return {
      entry: saved,
      ticket: this.buildTicket(saved, parking),
    };
  }

  async registerExit(dto: CarExitDto) {
    const entry = await this.findById(dto.id);
    if (entry.exitDateTime) {
      throw new BadRequestException('Vehicle has already exited');
    }

    const parking = await this.getParking(entry.parkingCode);
    const exitTime = dto.exitDateTime ? new Date(dto.exitDateTime) : new Date();
    const chargedAmount = this.calculateCharge(
      entry.entryDateTime,
      exitTime,
      parking.feePerHour,
    );

    entry.exitDateTime = exitTime;
    entry.chargedAmount = chargedAmount;
    const saved = await this.carEntryRepository.save(entry);

    await this.parkingClient.incrementSpace(entry.parkingCode);

    this.logger.log(
      `Car exit: ${saved.plateNumber}, charged RWF ${chargedAmount}`,
    );

    return {
      entry: saved,
      bill: this.buildBill(saved, parking),
    };
  }

  async getTicket(id: string) {
    const entry = await this.findById(id);
    const parking = await this.getParking(entry.parkingCode);
    return this.buildTicket(entry, parking);
  }

  async getBill(id: string) {
    const entry = await this.findById(id);
    if (!entry.exitDateTime) {
      throw new BadRequestException(
        'Bill is only available after the vehicle has exited',
      );
    }
    const parking = await this.getParking(entry.parkingCode);
    return this.buildBill(entry, parking);
  }

  async findById(id: string): Promise<CarEntry> {
    const entry = await this.carEntryRepository.findOne({ where: { id } });
    if (!entry) {
      throw new NotFoundException(`Car entry ${id} not found`);
    }
    return entry;
  }

  async listActivePaginated(
    page: number,
    limit: number,
    parkingCode?: string,
  ): Promise<PaginatedResponseDto<CarEntry>> {
    const qb = this.carEntryRepository
      .createQueryBuilder('e')
      .where('e.exit_date_time IS NULL');
    if (parkingCode) {
      qb.andWhere('e.parking_code = :code', {
        code: parkingCode.toUpperCase(),
      });
    }
    qb.orderBy('e.entry_date_time', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [data, total] = await qb.getManyAndCount();
    return new PaginatedResponseDto(data, total, page, limit);
  }

  calculateCharge(
    entry: Date,
    exit: Date,
    feePerHour: number,
  ): number {
    const ms = exit.getTime() - entry.getTime();
    const hours = Math.max(1, Math.ceil(ms / (1000 * 60 * 60)));
    return Math.round(hours * feePerHour * 100) / 100;
  }

  private buildTicket(entry: CarEntry, parking: ParkingInfo) {
    return {
      ticketNumber: entry.ticketNumber,
      entryId: entry.id,
      plateNumber: entry.plateNumber,
      parkingCode: entry.parkingCode,
      parkingName: parking.parkingName,
      location: parking.location,
      entryDateTime: entry.entryDateTime,
      feePerHour: parking.feePerHour,
      message: 'Please keep this ticket until exit.',
    };
  }

  private buildBill(entry: CarEntry, parking: ParkingInfo) {
    const durationMs =
      (entry.exitDateTime?.getTime() ?? 0) - entry.entryDateTime.getTime();
    const hours = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60)));

    return {
      billId: uuidv4(),
      entryId: entry.id,
      ticketNumber: entry.ticketNumber,
      plateNumber: entry.plateNumber,
      parkingCode: entry.parkingCode,
      parkingName: parking.parkingName,
      location: parking.location,
      entryDateTime: entry.entryDateTime,
      exitDateTime: entry.exitDateTime,
      durationHours: hours,
      feePerHour: parking.feePerHour,
      totalAmount: entry.chargedAmount,
      currency: 'RWF',
    };
  }

  private getParking(code: string): Promise<ParkingInfo> {
    return this.parkingClient.findByCode(code);
  }
}
