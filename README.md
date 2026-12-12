# Product Catalog

A small full-stack app for managing a product catalog: list, filter by category, add, edit and delete products.

| Part | Folder | Runs on |
|---|---|---|
| Database | `database/` | PostgreSQL in Docker, `localhost:5432` |
| API | `backend/` | Express, `http://localhost:3000` |
| Web app | `frontend/` | Angular (SSR), `http://localhost:4200` |

The web app's server proxies every `/api/*` request to the API (see `frontend/src/server.ts`), so the browser only ever talks to `localhost:4200` and no CORS setup is needed.

## Tech stack

### Frontend (`frontend/`)

- [Angular](https://angular.dev) 22: standalone components, signals, `httpResource`, `@defer`
- [Angular SSR](https://angular.dev/guide/ssr) (`@angular/ssr`) with an [Express](https://expressjs.com) server
- Plain CSS with custom properties; light and dark themes follow the OS setting

### Backend (`backend/`)

- [Node.js](https://nodejs.org) (ES modules, built-in `--watch` and `--env-file` support)
- [Express](https://expressjs.com) 5
- [node-postgres (`pg`)](https://node-postgres.com) with parameterized queries

### Database (`database/`)

- [PostgreSQL](https://www.postgresql.org) 18 (official `postgres:18` Docker image; product ids use the built-in `uuidv7()`)
- [Docker Compose](https://docs.docker.com/compose/)

## Prerequisites

- **Node.js** `^22.22.3`, `^24.15.0` or `>=26` (required by Angular 22) and npm
- **Docker** with Docker Compose, running

## Running locally

Run each service in its own terminal, starting from the project root.

### 1. Database

```sh
cd database
docker compose up -d
```

On the first start, Postgres creates the `product_catalog` database and runs `database/init.sql`. That script creates the `products` table and adds 6 sample products in 3 categories: Furniture (3), Electronics (2) and Groceries (1). The data is kept in the `pgdata` Docker volume between restarts.

### 2. API

```sh
cd backend
cp .env.example .env   # first time only
npm install            # first time, or after dependencies change
npm run dev
```

`npm run dev` restarts the API when a file in `src/` changes. Use `npm start` to run without watching. Check it's up with:

```sh
curl http://localhost:3000/api/health   # {"status":"ok"}
```

`.env` holds the port and the database connection. The defaults match `database/docker-compose.yml`:

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | API port |
| `PGHOST` | `localhost` | Postgres host |
| `PGPORT` | `5432` | Postgres port |
| `PGUSER` | `postgres` | Postgres user |
| `PGPASSWORD` | `postgres` | Postgres password |
| `PGDATABASE` | `product_catalog` | Database name |

### 3. Web app

```sh
cd frontend
npm install   # first time, or after dependencies change
npm start
```

Open <http://localhost:4200>. The dev server reloads on changes and forwards `/api` requests to `http://localhost:3000`. To forward them somewhere else, set `API_URL` before starting, for example `API_URL=http://localhost:3001 npm start`.

