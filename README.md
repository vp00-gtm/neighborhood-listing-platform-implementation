# Haven Real Estate

A React and TypeScript home-search frontend backed by an Express API and PostgreSQL.

## Run with Docker

1. Copy `.env.example` to `.env`, then replace `CHANGE_ME_local_only` in both database settings with the same local-only password. Do not use the example placeholder in production. `.env` is ignored by Git.
2. Start the services from the project root:

   ```sh
   docker compose up --build
   ```

3. Open `http://localhost:3000`. The API is available at `http://localhost:5000`, and `http://localhost:5000/health` checks its database connection.

PostgreSQL initializes its tables and sample listings the first time its data volume is created. Stop the services with `docker compose down`; remove the database and its data with `docker compose down -v`. For the separate production container configuration, see `docker-compose.prod.yml` and `docs/security-production-hardening-audit.md`.

## Run builds locally

Install dependencies and build each app from its own directory:

```sh
cd server
npm install
npm run build

cd ../client
npm install
npm run build
```

The API requires a PostgreSQL instance and `DATABASE_URL`. The client defaults to the local API at `http://localhost:5000/api`; set `VITE_API_BASE_URL` to change it.

## API

- `GET /health` — database connectivity status
- `GET /api/properties` — listings with featured-first ordering and assigned agent contact details; optional `minPrice` and `propertyType` (`single-family`, `condo`, `townhouse`, or `all`) filters
- `GET /api/sponsors` — featured sponsor

Property cards show featured placement and include a direct email link to the assigned listing agent for tour requests. The sample sponsor banner appears directly below the search filters.
