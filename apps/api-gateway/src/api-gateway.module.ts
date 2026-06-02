import {
  getGrpcClientOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthHttpController } from './controllers/auth.controller';
import { ParkingsHttpController } from './controllers/parkings.controller';
import { ReportsHttpController } from './controllers/reports.controller';
import { UsersHttpController } from './controllers/users.controller';
import { VehiclesHttpController } from './controllers/vehicles.controller';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { MicroserviceProxyService } from './services/microservice-proxy.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'xzw-dev-secret'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '24h') },
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: 'AUTH_PACKAGE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) =>
          getGrpcClientOptions(
            GRPC_PACKAGES.AUTH,
            GRPC_PROTO_FILES.AUTH,
            config.get('AUTH_GRPC_URL', '127.0.0.1:50051'),
          ),
      },
      {
        name: 'PARKING_PACKAGE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) =>
          getGrpcClientOptions(
            GRPC_PACKAGES.PARKING,
            GRPC_PROTO_FILES.PARKING,
            config.get('PARKING_GRPC_URL', '127.0.0.1:50052'),
          ),
      },
      {
        name: 'VEHICLE_PACKAGE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) =>
          getGrpcClientOptions(
            GRPC_PACKAGES.VEHICLE,
            GRPC_PROTO_FILES.VEHICLE,
            config.get('VEHICLE_GRPC_URL', '127.0.0.1:50053'),
          ),
      },
      {
        name: 'REPORT_PACKAGE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) =>
          getGrpcClientOptions(
            GRPC_PACKAGES.REPORT,
            GRPC_PROTO_FILES.REPORT,
            config.get('REPORT_GRPC_URL', '127.0.0.1:50054'),
          ),
      },
    ]),
  ],
  controllers: [
    AuthHttpController,
    UsersHttpController,
    ParkingsHttpController,
    VehiclesHttpController,
    ReportsHttpController,
  ],
  providers: [
    MicroserviceProxyService,
    JwtStrategy,
    JwtAuthGuard,
    RolesGuard,
  ],
})
export class ApiGatewayModule {}
