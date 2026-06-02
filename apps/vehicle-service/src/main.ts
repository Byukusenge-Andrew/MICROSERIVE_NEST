import {
  getGrpcServerOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { VehicleServiceModule } from './vehicle-service.module';

async function bootstrap() {
  const logger = new Logger('VehicleService');
  const url = process.env.VEHICLE_GRPC_URL || '0.0.0.0:50053';

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    VehicleServiceModule,
    getGrpcServerOptions(
      GRPC_PACKAGES.VEHICLE,
      GRPC_PROTO_FILES.VEHICLE,
      url,
    ),
  );

  await app.listen();
  logger.log(`Vehicle microservice listening on gRPC ${url}`);
}

bootstrap();
