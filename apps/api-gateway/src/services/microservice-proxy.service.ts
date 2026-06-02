import {
  BadGatewayException,
  HttpException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

type GrpcService = Record<
  string,
  (payload: unknown) => import('rxjs').Observable<unknown>
>;

@Injectable()
export class MicroserviceProxyService {
  private readonly logger = new Logger(MicroserviceProxyService.name);

  async call<T>(
    client: ClientGrpc,
    serviceName: string,
    methodName: string,
    payload: unknown = {},
    ms = 8000,
  ): Promise<T> {
    try {
      const service = client.getService<GrpcService>(serviceName);
      const method = service[methodName];
      if (!method) {
        throw new BadGatewayException(
          `gRPC method ${serviceName}.${methodName} not found`,
        );
      }
      return (await firstValueFrom(
        method.call(service, payload).pipe(timeout(ms)),
      )) as T;
    } catch (error) {
      this.logger.error(
        `gRPC call failed [${serviceName}.${methodName}]: ${error}`,
      );
      if (error instanceof HttpException) {
        throw error;
      }
      if (error && typeof error === 'object' && 'statusCode' in error) {
        const rpc = error as {
          statusCode: number;
          message: string | string[];
        };
        throw new HttpException(rpc.message, rpc.statusCode);
      }
      throw new BadGatewayException('Microservice unavailable');
    }
  }
}
