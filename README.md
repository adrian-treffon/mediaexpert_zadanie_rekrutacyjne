# MediaExpert Recruitment Task

**Author:** Adrian Treffon

A full-stack product management application built with ASP.NET Core and Angular.

---

## Tech Stack

### Backend
- **ASP.NET Core 10** — REST API
- **Entity Framework Core 10** — ORM with SQL Server
- **MediatR** — CQRS pattern (commands & queries)
- **FluentValidation** — request validation via pipeline behavior
- **Swagger / Scalar** — API documentation

### Frontend
- **Angular 19** (standalone components, signals)
- **Tailwind CSS** — utility-first styling
- **RxJS** — reactive data flow

### Infrastructure
- **SQL Server 2022** — database
- **Docker + Docker Compose** — containerized environment
- **Nginx** — frontend production server with `/api` reverse proxy

### Testing
- **Vitest** — Angular unit tests
- **NUnit** — .NET unit and integration tests
- **Playwright** — end-to-end tests (Chromium, Firefox, WebKit, Mobile)

---

## Project Structure

```
.
├── backend/
│   ├── Api/
│   │   ├── Features/
│   │   │   └── Products/
│   │   │       ├── Command/
│   │   │       │   └── CreateProduct/          # CreateProductCommand, Handler, Validator
│   │   │       │   └── ProductsCommandController.cs
│   │   │       ├── Queries/
│   │   │       │   └── GetProducts/            # Query, Handler, Result, Validator
│   │   │       │   └── ProductsQueryController.cs
│   │   │       └── Shared/                     # Product, ProductRepository, ValidationBehaviour, ExceptionHandlingMiddleware
│   │   ├── Infrastructure/
│   │   │   └── Data/
│   │   │       ├── Configurations/             # EF Core entity config
│   │   │       ├── Migrations/                 # EF Core migrations
│   │   │       └── DatabaseContext.cs
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh                       # Runs migrations then starts API
│   │   └── Program.cs
│   ├── Api.Tests/                              # Unit tests (NUnit)
│   └── Api.Integration.Tests/                 # Integration tests (NUnit, requires DB)
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── core/
│   │       ├── features/products/
│   │       │   ├── components/
│   │       │   │   ├── product-form/
│   │       │   │   └── product-list/
│   │       │   └── services/
│   │       │       ├── product.service.ts
│   │       │       └── product.service.spec.ts # Unit tests (Vitest)
│   │       └── shared/directives/
│   │           ├── price-input.directive.ts
│   │           └── price-input.directive.spec.ts
│   ├── e2e/
│   │   └── products.spec.ts                   # Playwright e2e tests
│   ├── nginx.conf
│   ├── proxy.conf.json                        # Dev proxy → backend
│   ├── playwright.config.ts
│   └── Dockerfile
└── docker-compose.yml
```

---

## Running with Docker (recommended)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Start everything

```bash
docker compose up --build
```

This single command:
1. Starts **SQL Server** and waits until it's healthy
2. Builds and starts the **backend** — runs EF Core migrations automatically before the API starts
3. Builds and starts the **frontend** via Nginx

### URLs

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:4200        |
| Backend  | http://localhost:5000        |
| Swagger  | http://localhost:5000/swagger |

### Stop

```bash
docker compose down
```

---

## Running Locally (without Docker)

The database must still run in Docker — there is no local DB setup.

### 1. Start the database

```bash
docker compose up db
```

### 2. Start the backend

> **Migrations must be applied manually** before the first run:
> ```bash
> cd backend/Api
> dotnet ef database update
> ```

```bash
cd backend/Api
dotnet run
```

The API will be available at `https://localhost:7090` (HTTPS) or `http://localhost:5062`.

### 3. Start the frontend

```bash
cd frontend
npm install
npm start
```

The dev server starts at `http://localhost:4200` and proxies `/api` requests to `https://localhost:7090` via `proxy.conf.json`.

---

## API Endpoints

All endpoints are available under `/api/products`. Full interactive documentation is available via Swagger.

| Method | Endpoint                          | Description                        |
|--------|-----------------------------------|------------------------------------|
| GET    | `/api/products?pageNumber=1&pageSize=10` | Get paginated list of products |
| POST   | `/api/products`                   | Create a new product               |

### Example response — GET `/api/products`

```json
{
  "products": [
    { "code": "P01", "name": "Alpha Widget", "price": 9.99 }
  ],
  "totalCount": 7,
  "pageNumber": 1,
  "pageSize": 10
}
```

### Example request — POST `/api/products`

```json
{
  "code": "P08",
  "name": "New Product",
  "price": 24.99
}
```

---

## Running Unit Tests — Angular (Vitest)

```bash
cd frontend
npm run test
```

---

## Running Unit Tests — .NET (NUnit)

```bash
cd backend/Api.Tests
dotnet test
```

---

## Running Integration Tests — .NET (NUnit)

Integration tests run against the real SQL Server database. The database must be running in Docker before executing the tests.

### 1. Start the database

```bash
docker compose up db
```

### 2. Run the tests

```bash
cd backend/Api.Integration.Test
dotnet test
```

---

## Running Playwright Tests

Tests mock all API calls via `page.route()` — no running backend required.

### Prerequisites

```bash
cd frontend
npm install
npx playwright install
```

### Run all tests

```bash
npx playwright test
```

### Run a specific browser only

```bash
npx playwright test --project=chromium
```

### Open the HTML report

```bash
npx playwright show-report
```

### Run in headed mode (watch the browser)

```bash
npx playwright test --headed
```

> The dev server (`ng serve`) starts automatically before the tests and reuses an existing instance if already running.

### Test coverage

| Suite            | Cases                                                               |
|------------------|---------------------------------------------------------------------|
| Product list     | Renders products, shows empty state, shows error on API failure     |
| Add product form | Opens on button click, closes on cancel                            |
| Pagination       | Hidden on single page, renders page buttons, navigates between pages |
