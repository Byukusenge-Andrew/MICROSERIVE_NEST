# Software Requirements — XZW LTD Parking System

## 1. Business context

XZW LTD manages parking in Kigali and other Rwandan areas, providing security and collecting street/private parking fees. The legacy monolith caused scaling, deployment, and downtime issues. The upgraded system uses **microservices** for independent scaling and deployment.

## 2. Functional requirements

### FR-1 User management (Task 2)

| ID | Requirement |
|----|-------------|
| FR-1.1 | Users register with `id`, `firstName`, `lastName`, `email`, `password` |
| FR-1.2 | Roles: `admin`, `parking_attendant` |
| FR-1.3 | JWT token-based authentication |
| FR-1.4 | Admin and attendants can login after signup |

### FR-2 Parking management (Task 3)

| ID | Requirement |
|----|-------------|
| FR-2.1 | Admin registers parking: `code`, `parkingName`, spaces, `location`, `feePerHour` |
| FR-2.2 | Attendants view available parkings, spaces, and hourly fees |

### FR-3 Vehicle entry/exit (Task 4)

| ID | Requirement |
|----|-------------|
| FR-3.1 | Car entry: `id`, `plateNumber`, `parkingCode`, `entryDateTime`; `exitDateTime` null; `chargedAmount` = 0 |
| FR-3.2 | On exit: update `exitDateTime` and `chargedAmount` |
| FR-3.3 | Generate ticket on entry |
| FR-3.4 | Generate bill (duration + total) on exit |
| FR-3.5 | Decrement/increment vacant spaces on entry/exit |

### FR-4 Reporting (Task 5)

| ID | Requirement |
|----|-------------|
| FR-4.1 | Outgoing cars between two datetimes with total amount charged |
| FR-4.2 | Incoming cars between two datetimes |
| FR-4.3 | Cars entered per parking location (admin analytics) |

## 3. Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | REST API documented with Swagger |
| NFR-2 | Pagination on all list endpoints |
| NFR-3 | Structured logging per service |
| NFR-4 | Input validation and global exception handling |
| NFR-5 | CORS, Helmet, JWT authorization |
| NFR-6 | PostgreSQL persistence via TypeORM |

## 4. Data flow

```
User → API Gateway → Auth Service → users table
Admin → Gateway → Parking Service (gRPC) → parkings table
Attendant → Gateway → Vehicle Service (gRPC) → car_entries table
                      ↓ (gRPC)
                 Parking Service (update spaces)
Admin → Gateway → Report Service → aggregate car_entries
```

## 5. Forms / UI mapping (for future frontend)

| Form | Fields | Backend endpoint |
|------|--------|------------------|
| Signup | firstName, lastName, email, password | POST `/api/auth/register` |
| Login | email, password | POST `/api/auth/login` |
| Register parking | code, parkingName, totalSpaces, location, feePerHour | POST `/api/parkings` |
| Car entry | plateNumber, parkingCode | POST `/api/vehicles/entry` |
| Car exit | entry id (optional exit time) | PATCH `/api/vehicles/:id/exit` |
| Outgoing report | from, to, parkingCode (optional) | GET `/api/reports/outgoing` |
| Incoming report | from, to, parkingCode (optional) | GET `/api/reports/incoming` |

## 6. Out of scope (this repository)

- React frontend
- Figma mockups (Task 1 design artifact — described in requirements only)
- Payment gateway integration (fees calculated, not processed)
