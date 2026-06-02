import { PARKING_GRPC } from '@app/common';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

export interface ParkingInfo {
  code: string;
  parkingName: string;
  feePerHour: number;
  availableSpaces: number;
  location: string;
}

interface ParkingGrpcService {
  FindByCode(data: { code: string }): import('rxjs').Observable<ParkingInfo>;
  DecrementSpace(data: { code: string }): import('rxjs').Observable<ParkingInfo>;
  IncrementSpace(data: { code: string }): import('rxjs').Observable<ParkingInfo>;
}

@Injectable()
export class ParkingGrpcClient implements OnModuleInit {
  private readonly logger = new Logger(ParkingGrpcClient.name);
  private parkingService: ParkingGrpcService;

  constructor(@Inject('PARKING_PACKAGE') private readonly client: ClientGrpc) {}

  onModuleInit(): void {
    this.parkingService = this.client.getService<ParkingGrpcService>(
      PARKING_GRPC.SERVICE,
    );
  }

  findByCode(code: string): Promise<ParkingInfo> {
    return this.invoke(() => this.parkingService.FindByCode({ code }));
  }

  decrementSpace(code: string): Promise<ParkingInfo> {
    return this.invoke(() => this.parkingService.DecrementSpace({ code }));
  }

  incrementSpace(code: string): Promise<ParkingInfo> {
    return this.invoke(() => this.parkingService.IncrementSpace({ code }));
  }

  private invoke<T>(fn: () => import('rxjs').Observable<T>): Promise<T> {
    return firstValueFrom(fn().pipe(timeout(5000))).catch((error) => {
      this.logger.error(`Parking gRPC error: ${error}`);
      throw new BadRequestException('Parking service unavailable');
    });
  }
}
