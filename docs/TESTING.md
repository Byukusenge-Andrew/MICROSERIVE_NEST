# XZW Parking API — Testing Guide

Manual test guide for the backend API. Base URL (local): **http://localhost:3000**

| Tool | URL |
|------|-----|
| Swagger UI | http://localhost:3000/api/docs |
| Health check | Use any public endpoint below |

---

## 1. Before you test

### Start services

**Option A — Local (development)**

```bash
npm install
npm run docker:db          # PostgreSQL only
npm run start:dev          # gateway + all gRPC services
```

**Option B — Full Docker stack**

```bash
npm run docker:up:build
```

### Checklist

- [ ] PostgreSQL is running (`docker compose ps` shows `postgres` healthy)
- [ ] All 5 Node processes are up (gateway, auth, parking, vehicle, report) **or** Docker containers are running
- [ ] No TypeScript/build errors in the terminal
- [ ] Swagger opens at http://localhost:3000/api/docs

---

## 2. Variables (use in requests)

Set these after login. Replace values from your responses.

| Variable | Example | How to get it |
|----------|---------|----------------|
| `BASE_URL` | `http://localhost:3000` | Fixed |
| `TOKEN` | `eyJhbG...` | `accessToken` from register/login |
| `PARKING_CODE` | `KGD-01` | From create parking response |
| `ENTRY_ID` | UUID | From car entry response `entry.id` |

**PowerShell**

```powershell
$BASE_URL = "http://localhost:3000"
$TOKEN = ""   # paste after login
$headers = @{ Authorization = "Bearer $TOKEN"; "Content-Type" = "application/json" }
```

**Bash**

```bash
export BASE_URL=http://localhost:3000
export TOKEN=""   # paste after login
```

---

## 3. Recommended test order

```mermaid
flowchart LR
  A[Register Admin] --> B[Login]
  B --> C[Create Parking]
  C --> D[Register Attendant]
  D --> E[Car Entry + Ticket]
  E --> F[Car Exit + Bill]
  F --> G[Reports]
```

| Step | Task | Role |
|------|------|------|
| 1 | Register admin | — |
| 2 | Login admin | admin |
| 3 | Create parking lot | admin |
| 4 | Register parking attendant | — |
| 5 | Login attendant | parking_attendant |
| 6 | List parkings / view by code | admin or attendant |
| 7 | Register car entry | admin or attendant |
| 8 | Get ticket | admin or attendant |
| 9 | Register car exit | admin or attendant |
| 10 | Get bill | admin or attendant |
| 11 | Incoming / outgoing reports | admin or attendant |
| 12 | Cars by location | admin only |
| 13 | List users | admin only |

---

## 4. Auth (public)

### 4.1 Register admin

**POST** `/api/auth/register`

```json
{
  "firstName": "Alice",
  "lastName": "Admin",
  "email": "alice.admin@xzw.rw",
  "password": "AdminPass123",
  "role": "admin"
}
```

**Expected:** `200` — body includes `user` and `accessToken`.

**curl**

```bash
curl -X POST %BASE_URL%/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"firstName\":\"Alice\",\"lastName\":\"Admin\",\"email\":\"alice.admin@xzw.rw\",\"password\":\"AdminPass123\",\"role\":\"admin\"}"
```

**PowerShell**

```powershell
Invoke-RestMethod -Method Post -Uri "$BASE_URL/api/auth/register" -ContentType "application/json" -Body (@{
  firstName = "Alice"; lastName = "Admin"; email = "alice.admin@xzw.rw"
  password = "AdminPass123"; role = "admin"
} | ConvertTo-Json)
```

### 4.2 Register parking attendant

Same endpoint, use `"role": "parking_attendant"` and a different email:

```json
{
  "firstName": "Jean",
  "lastName": "Uwimana",
  "email": "jean.attendant@xzw.rw",
  "password": "AttendantPass123",
  "role": "parking_attendant"
}
```

### 4.3 Login

**POST** `/api/auth/login`

```json
{
  "email": "alice.admin@xzw.rw",
  "password": "AdminPass123"
}
```

**Expected:** `accessToken` — save as `TOKEN` for protected routes.

**Negative tests**

| Case | Body | Expected |
|------|------|----------|
| Wrong password | valid email, bad password | `401` |
| Unknown email | fake email | `401` |
| Short password on register | password &lt; 6 chars | `400` validation |
| Duplicate email | same email twice | `409` |

---

## 5. Users (admin only)

**GET** `/api/users?page=1&limit=10`

**Header:** `Authorization: Bearer {TOKEN}` (admin token)

**Expected:** Paginated list: `data`, `total`, `page`, `limit`, `totalPages`.

**Negative:** attendant token → `403 Forbidden`.

---

## 6. Parkings

### 6.1 Create parking (admin)

**POST** `/api/parkings`

```json
{
  "code": "KGD-01",
  "parkingName": "Kigali Downtown Parking",
  "totalSpaces": 50,
  "location": "Kigali City Center",
  "feePerHour": 500
}
```

**Expected:** `availableSpaces` equals `totalSpaces` (50). Save `code` as `PARKING_CODE`.

### 6.2 List parkings (admin or attendant)

**GET** `/api/parkings?page=1&limit=10`

Optional filter: `&location=Kigali`

### 6.3 Get parking by code

**GET** `/api/parkings/KGD-01`

**Expected:** `feePerHour`, `availableSpaces`, `location`.

---

## 7. Vehicles (entry / exit)

### 7.1 Car entry

**POST** `/api/vehicles/entry`

```json
{
  "plateNumber": "RAB 123 A",
  "parkingCode": "KGD-01"
}
```

**Expected:**

- `entry` with `exitDateTime: null`, `chargedAmount: 0`
- `ticket` with `ticketNumber`, parking details
- Parking `availableSpaces` decreased by 1

Save `entry.id` as `ENTRY_ID`.

### 7.2 Get ticket

**GET** `/api/vehicles/{ENTRY_ID}/ticket`

### 7.3 List active (parked) vehicles

**GET** `/api/vehicles/active?page=1&limit=10`

Optional: `&parkingCode=KGD-01`

### 7.4 Car exit

**PATCH** `/api/vehicles/{ENTRY_ID}/exit`

```json
{}
```

Or with explicit exit time:

```json
{
  "exitDateTime": "2026-06-01T22:00:00.000Z"
}
```

**Expected:**

- `entry.exitDateTime` set
- `entry.chargedAmount` &gt; 0 (minimum 1 hour × `feePerHour`)
- `bill` with `durationHours`, `totalAmount`, `currency: "RWF"`
- Parking `availableSpaces` increased by 1

### 7.5 Get bill (after exit only)

**GET** `/api/vehicles/{ENTRY_ID}/bill`

**Before exit:** `400` — bill only available after exit.

### 7.6 Get entry by ID

**GET** `/api/vehicles/{ENTRY_ID}`

**Negative tests**

| Case | Expected |
|------|----------|
| Entry same plate while still inside | `400` already parked |
| Exit twice on same entry | `400` already exited |
| Entry with unknown parking code | `400` / `404` |
| Entry when parking full (`availableSpaces` = 0) | `400` no spaces |

---

## 8. Reports

Use ISO 8601 dates for `from` and `to`.

### 8.1 Outgoing cars (exited + charged)

**GET** `/api/reports/outgoing?from=2026-01-01T00:00:00.000Z&to=2026-12-31T23:59:59.999Z&page=1&limit=10`

Optional: `&parkingCode=KGD-01`

**Expected:** `data` array + `summary.totalAmountCharged`, `summary.currency: "RWF"`.

### 8.2 Incoming cars (entries in range)

**GET** `/api/reports/incoming?from=2026-01-01T00:00:00.000Z&to=2026-12-31T23:59:59.999Z&page=1&limit=10`

**Expected:** `summary.totalEntries`.

### 8.3 Cars by location (admin only)

**GET** `/api/reports/cars-by-location`

**Expected:** `locations[]` with `parkingCode`, `totalCarsEntered`, `currentlyParked`.

---

## 9. Swagger UI testing

1. Open http://localhost:3000/api/docs
2. Run **POST /api/auth/login** → copy `accessToken`
3. Click **Authorize** → enter: `Bearer <paste-token>`
4. Execute protected endpoints in order (sections 5–8)

---

## 10. Full flow script (curl, bash)

```bash
BASE=http://localhost:3000

# 1. Admin
REG=$(curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" -d '{"firstName":"Alice","lastName":"Admin","email":"test.admin@xzw.rw","password":"AdminPass123","role":"admin"}')
TOKEN=$(echo $REG | jq -r '.accessToken')

# 2. Parking
curl -s -X POST $BASE/api/parkings -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"code":"TST-01","parkingName":"Test Lot","totalSpaces":10,"location":"Kigali","feePerHour":500}'

# 3. Entry
ENTRY=$(curl -s -X POST $BASE/api/vehicles/entry -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"plateNumber":"RAB 999 Z","parkingCode":"TST-01"}')
ENTRY_ID=$(echo $ENTRY | jq -r '.entry.id')

# 4. Exit
curl -s -X PATCH $BASE/api/vehicles/$ENTRY_ID/exit -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'

# 5. Report
curl -s "$BASE/api/reports/outgoing?from=2026-01-01T00:00:00.000Z&to=2026-12-31T23:59:59.999Z" -H "Authorization: Bearer $TOKEN"
```

Requires [jq](https://jqlang.org/) installed.

---

## 11. Pagination

All list endpoints accept:

| Query | Default | Max |
|-------|---------|-----|
| `page` | 1 | — |
| `limit` | 10 | 100 |

Verify `total`, `totalPages`, and `data.length` match expectations.

---

## 12. Security checks

| Test | How | Expected |
|------|-----|----------|
| No token on protected route | omit `Authorization` | `401` |
| Invalid token | `Bearer invalid` | `401` |
| Attendant creates parking | attendant `POST /api/parkings` | `403` |
| Attendant lists users | attendant `GET /api/users` | `403` |
| CORS | browser from allowed origin in `.env` | preflight OK |

---

## 13. Troubleshooting

| Problem | What to check |
|---------|----------------|
| `502` / Microservice unavailable | All gRPC services running; ports 50051–50054 free |
| `ECONNREFUSED` on DB | `npm run docker:db` or `docker compose up postgres` |
| gRPC / proto errors | Run from repo root; `proto/` folder exists |
| `401` right after register | Use `accessToken` from response, prefix `Bearer ` |
| Empty reports | Widen `from`/`to` range; ensure cars were entered in that period |

**View Docker logs**

```bash
npm run docker:logs
```

---

## 14. Test result checklist

Copy and mark as you go:

```
[ ] Admin register + login
[ ] Attendant register + login
[ ] Create parking (admin)
[ ] List / get parking (attendant)
[ ] Car entry + ticket
[ ] availableSpaces decremented
[ ] Car exit + bill
[ ] availableSpaces incremented
[ ] Outgoing report + total charged
[ ] Incoming report
[ ] Cars by location (admin)
[ ] List users (admin)
[ ] Pagination works
[ ] Role restrictions (403) verified
[ ] Swagger Authorize flow works
```

---

## 15. Sample test data (Rwanda)

| Field | Sample values |
|-------|----------------|
| Location | Kigali City Center, Nyabugogo, Remera |
| Parking code | `KGD-01`, `NYB-02`, `REM-03` |
| Plate numbers | `RAB 123 A`, `RAD 456 B`, `RAC 789 C` |
| Fee per hour (RWF) | 300, 500, 1000 |

---

*XZW LTD Parking Management System — backend testing guide*
