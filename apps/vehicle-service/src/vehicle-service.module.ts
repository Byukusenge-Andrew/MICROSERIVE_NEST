import {
  getGrpcClientOptions,
  GRPC_PACKAGES,
  GRPC_PROTO_FILES,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParkingGrpcClient } from './clients/parking-grpc.client';
import { VehicleController } from './controllers/vehicle.controller';
import { CarEntry } from './entities/car-entry.entity';
import { VehicleService } from './services/vehicle.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'xzw'),
        password: config.get('DB_PASSWORD', 'xzw_secret'),
        database: config.get('DB_DATABASE', 'xzw_parking'),
        entities: [CarEntry],
        synchronize: true,
        logging: config.get('NODE_ENV') !== 'production',
      }),
    }),
    TypeOrmModule.forFeature([CarEntry]),
    ClientsModule.registerAsync([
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
    ]),
  ],
  controllers: [VehicleController],
  providers: [VehicleService, ParkingGrpcClient],
})
export class VehicleServiceModule {}
