import { PaginatedResponseDto } from '@app/common';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateParkingDto } from '../dto/create-parking.dto';
import { Parking } from '../entities/parking.entity';

@Injectable()
export class ParkingService {
  private readonly logger = new Logger(ParkingService.name);

  constructor(
    @InjectRepository(Parking)
    private readonly parkingRepository: Repository<Parking>,
  ) {}

  async create(dto: CreateParkingDto): Promise<Parking> {
    const exists = await this.parkingRepository.findOne({
      where: { code: dto.code.toUpperCase() },
    });
    if (exists) {
      throw new ConflictException(`Parking code ${dto.code} already exists`);
    }
    const parking = this.parkingRepository.create({
      code: dto.code.toUpperCase(),
      parkingName: dto.parkingName,
      totalSpaces: dto.totalSpaces,
      availableSpaces: dto.totalSpaces,
      location: dto.location,
      feePerHour: dto.feePerHour,
    });
    const saved = await this.parkingRepository.save(parking);
    this.logger.log(`Parking registered: ${saved.code} at ${saved.location}`);
    return saved;
  }

  async findAllPaginated(
    page: number,
    limit: number,
    location?: string,
  ): Promise<PaginatedResponseDto<Parking>> {
    const qb = this.parkingRepository.createQueryBuilder('p');
    if (location) {
      qb.andWhere('p.location ILIKE :location', {
        location: `%${location}%`,
      });
    }
    qb.orderBy('p.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [data, total] = await qb.getManyAndCount();
    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findByCode(code: string): Promise<Parking> {
    const parking = await this.parkingRepository.findOne({
      where: { code: code.toUpperCase() },
    });
    if (!parking) {
      throw new NotFoundException(`Parking ${code} not found`);
    }
    return parking;
  }

  async decrementAvailableSpace(code: string): Promise<Parking> {
    const parking = await this.findByCode(code);
    if (parking.availableSpaces <= 0) {
      throw new BadRequestException('No available spaces in this parking');
    }
    parking.availableSpaces -= 1;
    const updated = await this.parkingRepository.save(parking);
    this.logger.log(
      `Space decremented for ${code}: ${updated.availableSpaces} remaining`,
    );
    return updated;
  }

  async incrementAvailableSpace(code: string): Promise<Parking> {
    const parking = await this.findByCode(code);
    if (parking.availableSpaces >= parking.totalSpaces) {
      throw new BadRequestException('Parking is already at full capacity');
    }
    parking.availableSpaces += 1;
    const updated = await this.parkingRepository.save(parking);
    this.logger.log(
      `Space incremented for ${code}: ${updated.availableSpaces} available`,
    );
    return updated;
  }
}
