# System Architecture

## Microservices

| Service | Port | Responsibility |
|---------|------|----------------|
| **api-gateway** | 3000 | HTTP REST, Swagger, JWT validation, role guards, routes to TCP services |
| **auth-service** | 3001 | User CRUD, bcrypt passwords, JWT issuance |
| **parking-service** | 3002 | Parking lot registry, available space tracking |
| **vehicle-service** | 3003 | Car entry/exit, tickets, bills; calls parking-service for space updates |
| **report-service** | 3004 | Read-only analytics on `car_entries` |

## Communication

- **Client → Gateway:** HTTP/JSON
- **Gateway → Services:** **gRPC** (Protocol Buffers) — see `proto/*.proto`
- **Vehicle → Parking:** gRPC client (`ParkingService.FindByCode`, `DecrementSpace`, `IncrementSpace`)

### gRPC ports (default)

| Service | URL |
|---------|-----|
| auth-service | `0.0.0.0:50051` |
| parking-service | `0.0.0.0:50052` |
| vehicle-service | `0.0.0.0:50053` |
| report-service | `0.0.0.0:50054` |

Gateway connects via `AUTH_GRPC_URL`, `PARKING_GRPC_URL`, etc. in `.env`.

## Docker deployment

- One **Dockerfile per service** under `apps/*/Dockerfile` (multi-stage Node 20 Alpine).
- `docker-compose.yml` runs PostgreSQL plus all five services on network `xzw-network`.
- gRPC URLs use Docker service names (e.g. `auth-service:50051`) from the API gateway.

## Security model

1. Public: `POST /api/auth/register`, `POST /api/auth/login`
2. Protected: Bearer JWT in `Authorization` header
3. **RolesGuard** enforces `admin` vs `parking_attendant` per route

## Scalability notes

Each service can be replicated behind a load balancer independently. The shared PostgreSQL database is acceptable for development; production may use **database-per-service** with eventual consistency or saga patterns for cross-service transactions.

## Billing logic

- Minimum charge: **1 hour**
- Duration: `ceil((exit - entry) / 1 hour)`
- Amount: `hours × feePerHour` (RWF)

## Error handling

- HTTP: `AllExceptionsFilter` on gateway
- RPC: `RpcException` with `{ statusCode, message }` propagated to HTTP via `MicroserviceProxyService`
