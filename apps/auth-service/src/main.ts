import {
  getGrpcServerOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { AuthServiceModule } from './auth-service.module';

async function bootstrap() {
  const logger = new Logger('AuthService');
  const url = process.env.AUTH_GRPC_URL || '0.0.0.0:50051';

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthServiceModule,
    getGrpcServerOptions(GRPC_PACKAGES.AUTH, GRPC_PROTO_FILES.AUTH, url),
  );

  await app.listen();
  logger.log(`Auth microservice listening on gRPC ${url}`);
}

bootstrap();
