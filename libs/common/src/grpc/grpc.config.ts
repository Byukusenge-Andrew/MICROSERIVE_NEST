import { join } from 'path';
import { GrpcOptions, Transport } from '@nestjs/microservices';

export const GRPC_PACKAGES = {
  AUTH: 'auth',
  PARKING: 'parking',
  VEHICLE: 'vehicle',
  REPORT: 'report',
} as const;

export const GRPC_PROTO_FILES = {
  AUTH: 'auth.proto',
  PARKING: 'parking.proto',
  VEHICLE: 'vehicle.proto',
  REPORT: 'report.proto',
} as const;

export function getProtoPath(fileName: string): string {
  return join(process.cwd(), 'proto', fileName);
}

export function getGrpcServerOptions(
  packageName: string,
  protoFile: string,
  url: string,
): GrpcOptions {
  return {
    transport: Transport.GRPC,
    options: {
      package: packageName,
      protoPath: getProtoPath(protoFile),
      url,
    },
  };
}

export function getGrpcClientOptions(
  packageName: string,
  protoFile: string,
  url: string,
): GrpcOptions {
  return {
    transport: Transport.GRPC,
    options: {
      package: packageName,
      protoPath: getProtoPath(protoFile),
      url,
    },
  };
}
