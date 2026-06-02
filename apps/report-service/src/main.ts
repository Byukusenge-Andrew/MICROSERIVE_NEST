import {
  getGrpcServerOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { ReportServiceModule } from './report-service.module';

async function bootstrap() {
  const logger = new Logger('ReportService');
  const url = process.env.REPORT_GRPC_URL || '0.0.0.0:50054';

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ReportServiceModule,
    getGrpcServerOptions(GRPC_PACKAGES.REPORT, GRPC_PROTO_FILES.REPORT, url),
  );

  await app.listen();
  logger.log(`Report microservice listening on gRPC ${url}`);
}

bootstrap();
