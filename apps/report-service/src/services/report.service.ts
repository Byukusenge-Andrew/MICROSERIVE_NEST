import { PaginatedResponseDto } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DateRangeReportDto } from '../dto/date-range-report.dto';
import { CarEntry } from '../entities/car-entry.entity';

@Injectable()
export class ReportService {
  private readonly logger = new Logger(ReportService.name);

  constructor(
    @InjectRepository(CarEntry)
    private readonly carEntryRepository: Repository<CarEntry>,
  ) {}

  async outgoingReport(dto: DateRangeReportDto) {
    const from = new Date(dto.from);
    const to = new Date(dto.to);
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const qb = this.carEntryRepository
      .createQueryBuilder('e')
      .where('e.exit_date_time IS NOT NULL')
      .andWhere('e.exit_date_time BETWEEN :from AND :to', { from, to });

    if (dto.parkingCode) {
      qb.andWhere('e.parking_code = :code', {
        code: dto.parkingCode.toUpperCase(),
      });
    }

    const totalAmountResult = await qb
      .clone()
      .select('COALESCE(SUM(e.charged_amount), 0)', 'total')
      .getRawOne<{ total: string }>();

    const [data, total] = await qb
      .orderBy('e.exit_date_time', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const totalAmountCharged = parseFloat(totalAmountResult?.total ?? '0');

    this.logger.log(
      `Outgoing report ${dto.from} - ${dto.to}: ${total} records, total RWF ${totalAmountCharged}`,
    );

    return {
      ...new PaginatedResponseDto(data, total, page, limit),
      summary: {
        from: dto.from,
        to: dto.to,
        parkingCode: dto.parkingCode ?? 'ALL',
        totalRecords: total,
        totalAmountCharged,
        currency: 'RWF',
      },
    };
  }

  async incomingReport(dto: DateRangeReportDto) {
    const from = new Date(dto.from);
    const to = new Date(dto.to);
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;

    const qb = this.carEntryRepository
      .createQueryBuilder('e')
      .where('e.entry_date_time BETWEEN :from AND :to', { from, to });

    if (dto.parkingCode) {
      qb.andWhere('e.parking_code = :code', {
        code: dto.parkingCode.toUpperCase(),
      });
    }

    const [data, total] = await qb
      .orderBy('e.entry_date_time', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    this.logger.log(`Incoming report ${dto.from} - ${dto.to}: ${total} records`);

    return {
      ...new PaginatedResponseDto(data, total, page, limit),
      summary: {
        from: dto.from,
        to: dto.to,
        parkingCode: dto.parkingCode ?? 'ALL',
        totalEntries: total,
      },
    };
  }

  async carsByLocation() {
    const rows = await this.carEntryRepository
      .createQueryBuilder('e')
      .select('e.parking_code', 'parkingCode')
      .addSelect('COUNT(*)', 'totalCars')
      .addSelect(
        "SUM(CASE WHEN e.exit_date_time IS NULL THEN 1 ELSE 0 END)",
        'currentlyParked',
      )
      .groupBy('e.parking_code')
      .getRawMany<{
        parkingCode: string;
        totalCars: string;
        currentlyParked: string;
      }>();

    return rows.map((r) => ({
      parkingCode: r.parkingCode,
      totalCarsEntered: parseInt(r.totalCars, 10),
      currentlyParked: parseInt(r.currentlyParked, 10),
    }));
  }
}
