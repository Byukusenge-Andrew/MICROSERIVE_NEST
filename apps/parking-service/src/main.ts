import {
  getGrpcServerOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { ParkingServiceModule } from './parking-service.module';

async function bootstrap() {
  const logger = new Logger('ParkingService');
  const url = process.env.PARKING_GRPC_URL || '0.0.0.0:50052';

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ParkingServiceModule,
    getGrpcServerOptions(
      GRPC_PACKAGES.PARKING,
      GRPC_PROTO_FILES.PARKING,
      url,
    ),
  );

  await app.listen();
  logger.log(`Parking microservice listening on gRPC ${url}`);
}

bootstrap();
