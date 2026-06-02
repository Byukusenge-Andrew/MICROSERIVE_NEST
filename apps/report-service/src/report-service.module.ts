import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportController } from './controllers/report.controller';
import { CarEntry } from './entities/car-entry.entity';
import { ReportService } from './services/report.service';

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
  ],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportServiceModule {}
