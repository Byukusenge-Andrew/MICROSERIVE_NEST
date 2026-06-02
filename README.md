# XZW LTD — Car Parking Management System (Backend)

NestJS **microservices** backend for **XZW LTD**, managing and charging parking in Kigali and other areas in Rwanda. Replaces a monolithic system with independently deployable services, JWT security, TypeORM + PostgreSQL, Swagger documentation, pagination, and structured logging.

## Project description

XZW LTD operates street and private parking for local government and private entities. This backend supports:

- **User management** — registration, login, roles (`admin`, `parking_attendant`)
- **Parking lots** — register sites with code, name, capacity, location, hourly fee
- **Vehicle flow** — car entry/exit, tickets, bills, vacant space updates
- **Reporting** — incoming/outgoing vehicles by date range, totals charged, cars per location

## Architecture

```
                    ┌─────────────────┐
                    │   API Gateway   │  HTTP :3000 + Swagger
                    │  (REST + JWT)   │
                    └────────┬────────┘
        gRPC            gRPC │             gRPC             gRPC
    ┌──────────┐    ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
    │  Auth    │    │   Parking    │   │   Vehicle    │   │   Report     │
    │  :50051  │    │    :50052    │   │    :50053    │   │    :50054    │
    └────┬─────┘    └──────┬───────┘   └──────┬───────┘   └──────┬───────┘
         │                 │                  │                  │
         └─────────────────┴──────────────────┴──────────────────┘
                                    │
                           PostgreSQL (shared)
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATABASE.md](docs/DATABASE.md), and [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md).

## Tech stack

| Layer | Technology |
|--------|------------|
| Framework | NestJS 10 |
| Microservices | gRPC (Protocol Buffers) |
| ORM | TypeORM |
| Database | PostgreSQL 16 |
| Auth | JWT (Bearer) |
| API docs | Swagger UI |
| Security | Helmet, CORS, validation, role guards |

## Repository structure

```
apps/
  api-gateway/     # HTTP entry, Swagger, JWT guards
  auth-service/    # Users, register, login
  parking-service/ # Parking lot CRUD, space counts
  vehicle-service/ # Car entry/exit, tickets, bills
  report-service/  # Date-range reports
proto/             # gRPC .proto definitions (auth, parking, vehicle, report)
libs/
  common/          # Shared enums, DTOs, gRPC config, filters
docs/              # Requirements, architecture, database design, [testing guide](docs/TESTING.md)
```

Each service follows: `entities/`, `dto/`, `services/`, `controllers/`.

## Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)
- npm

## Quick start (local development)

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL only
npm run docker:db

# 3. Copy environment (if needed)
cp .env.example .env

# 4. Start all microservices (5 terminals or one command)
npm run start:dev
```

**Swagger UI:** http://localhost:3000/api/docs

## Docker (full stack)

Each service has its own Dockerfile under `apps/<service>/Dockerfile`. Build context is always the **repository root**.

| Service | Dockerfile | Port |
|---------|------------|------|
| api-gateway | `apps/api-gateway/Dockerfile` | 3000 (HTTP) |
| auth-service | `apps/auth-service/Dockerfile` | 50051 (gRPC) |
| parking-service | `apps/parking-service/Dockerfile` | 50052 (gRPC) |
| vehicle-service | `apps/vehicle-service/Dockerfile` | 50053 (gRPC) |
| report-service | `apps/report-service/Dockerfile` | 50054 (gRPC) |

```bash
# Build and run PostgreSQL + all microservices
npm run docker:up:build

# Or step by step
docker compose build
docker compose up -d

# View logs
npm run docker:logs
```

**Swagger (Docker):** http://localhost:3000/api/docs

Build a single service:

```bash
docker build -f apps/auth-service/Dockerfile -t xzw-auth-service .
```

Generic build (shared template):

```bash
docker build -f docker/service.Dockerfile --build-arg NEST_APP=auth-service -t xzw-auth-service .
```

## API overview

| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/api/auth/register` | Public | — |
| POST | `/api/auth/login` | Public | — |
| GET | `/api/users` | JWT | admin |
| POST | `/api/parkings` | JWT | admin |
| GET | `/api/parkings` | JWT | admin, attendant |
| GET | `/api/parkings/:code` | JWT | admin, attendant |
| POST | `/api/vehicles/entry` | JWT | admin, attendant |
| PATCH | `/api/vehicles/:id/exit` | JWT | admin, attendant |
| GET | `/api/vehicles/active` | JWT | admin, attendant |
| GET | `/api/vehicles/:id/ticket` | JWT | admin, attendant |
| GET | `/api/vehicles/:id/bill` | JWT | admin, attendant |
| GET | `/api/reports/outgoing?from=&to=` | JWT | admin, attendant |
| GET | `/api/reports/incoming?from=&to=` | JWT | admin, attendant |
| GET | `/api/reports/cars-by-location` | JWT | admin |

All list endpoints support `?page=1&limit=10`.

## Example flow

1. **Register admin:** `POST /api/auth/register` with `"role": "admin"`
2. **Login:** `POST /api/auth/login` → copy `accessToken`
3. **Authorize in Swagger:** click **Authorize**, paste `Bearer <token>`
4. **Create parking:** `POST /api/parkings`
5. **Car entry:** `POST /api/vehicles/entry` → receive ticket
6. **Car exit:** `PATCH /api/vehicles/{id}/exit` → receive bill, spaces updated
7. **Reports:** `GET /api/reports/outgoing?from=2026-01-01T00:00:00.000Z&to=2026-12-31T23:59:59.999Z`

## Build individual services

```bash
npx nest build api-gateway
npx nest build auth-service
npx nest build parking-service
npx nest build vehicle-service
npx nest build report-service
```

## License

Educational / assessment project for XWZ LTD parking system upgrade.
