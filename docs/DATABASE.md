# Database Design

**Database:** PostgreSQL (`xzw_parking`)

## ER diagram

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar password
        enum role
        timestamptz created_at
        timestamptz updated_at
    }

    PARKINGS {
        uuid id PK
        varchar code UK
        varchar parking_name
        int total_spaces
        int available_spaces
        varchar location
        decimal fee_per_hour
        timestamptz created_at
        timestamptz updated_at
    }

    CAR_ENTRIES {
        uuid id PK
        varchar plate_number
        varchar parking_code FK
        varchar ticket_number UK
        timestamptz entry_date_time
        timestamptz exit_date_time
        decimal charged_amount
        timestamptz created_at
        timestamptz updated_at
    }

    PARKINGS ||--o{ CAR_ENTRIES : hosts
```

## Table: `users`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK, auto-generated |
| first_name | VARCHAR | Required |
| last_name | VARCHAR | Required |
| email | VARCHAR | Unique, lowercase |
| password | VARCHAR | bcrypt hash, not returned in API |
| role | ENUM | `admin`, `parking_attendant` |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |

## Table: `parkings`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| code | VARCHAR | Unique, uppercase (e.g. `KGD-01`) |
| parking_name | VARCHAR | Display name |
| total_spaces | INT | Capacity |
| available_spaces | INT | Updated on entry/exit |
| location | VARCHAR | Area / address |
| fee_per_hour | DECIMAL(10,2) | RWF per hour |

On create: `available_spaces = total_spaces`.

## Table: `car_entries`

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| plate_number | VARCHAR | Uppercase |
| parking_code | VARCHAR | References `parkings.code` |
| ticket_number | VARCHAR | Unique, generated on entry |
| entry_date_time | TIMESTAMPTZ | Set on entry |
| exit_date_time | TIMESTAMPTZ | NULL until exit |
| charged_amount | DECIMAL(10,2) | Default 0; set on exit |

## Indexes (recommended for production)

```sql
CREATE INDEX idx_car_entries_entry ON car_entries(entry_date_time);
CREATE INDEX idx_car_entries_exit ON car_entries(exit_date_time);
CREATE INDEX idx_car_entries_parking ON car_entries(parking_code);
CREATE INDEX idx_car_entries_plate ON car_entries(plate_number);
```

## TypeORM

` synchronize: true` is enabled for development. Use migrations in production.
