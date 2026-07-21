# কিশোরগঞ্জ সময় — News Portal

A Bengali news portal with a Spring Boot backend and an Angular (SSR)
public site + admin CMS frontend.

## Stack

- **Backend:** Java 17, Spring Boot 3.5, Spring Security (JWT, stateless),
  Spring Data JPA, Flyway migrations, MySQL 8.
- **Frontend:** Angular 20 with server-side rendering (Angular Universal).
  The public site (home, category, article, journalist pages) is
  server-rendered per request; the admin CMS is client-rendered only.

## Repository layout

```
backend/    Spring Boot API (port 8092)
frontend/   Angular app — public site + admin CMS (SSR + client build)
```

## Local development

### Backend

Requires Java 17 and Maven.

```
cd backend
mvn spring-boot:run
```

By default this runs the `dev` profile: an in-memory H2 database that is
wiped whenever the backend restarts or the connection pool goes idle —
fine for quick UI iteration, not for anything you need to persist.

For a database that survives restarts, run against a local MySQL
instead:

```
mvn spring-boot:run -Dspring-boot.run.profiles=mysql-dev
```

This expects a local MySQL reachable at `localhost:3306` with
`root`/`root` credentials (overridable via `DB_URL` / `DB_USERNAME` /
`DB_PASSWORD`); it creates the `kishoreganj_somoy` schema and runs the
Flyway migrations on startup. `mysql-dev` also seeds default `admin` /
`editor` / `reporter` accounts (password `1234`) for local login.

Backend health check: `GET http://localhost:8092/api/health`

### Frontend

Requires Node.js.

```
cd frontend
npm install
npm start          # ng serve, http://localhost:4310
```

The dev server proxies API calls to `http://localhost:8092`
(`src/environments/environment.ts`).

### Running the test suite

```
cd backend
mvn test
```

This runs against an isolated in-memory H2 schema (not `mysql-dev`), so
it's safe to run anytime without touching local data.

## Production deployment

### Environment variables

The `prod` Spring profile (`SPRING_PROFILES_ACTIVE=prod`) requires these
to be set explicitly — there is no fallback, so the app will fail to
start without them:

| Variable | Purpose |
|---|---|
| `DB_URL` | JDBC URL for the production MySQL database |
| `DB_USERNAME` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `JWT_SECRET` | Secret used to sign auth tokens — must be a real, private value; the dev default is rejected in `prod` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list of the actual frontend origin(s), e.g. `https://kishoregonjsomoy.com` |
| `SITE_URL` | Canonical site URL, used in sitemap/RSS/Open Graph tags |
| `MEDIA_UPLOAD_DIR` | Directory for uploaded media. **Must be a persistent volume** — if this points at ephemeral container storage, every uploaded image is lost on the next deploy/restart |

Optional, with reasonable defaults (override only if needed):

| Variable | Default | Purpose |
|---|---|---|
| `JWT_EXPIRATION_SECONDS` | `3600` | Auth token lifetime |
| `RATE_LIMIT_LOGIN_PER_MINUTE` | `15` | Login attempts per IP per minute |
| `MEDIA_MAX_FILE_SIZE` / `MEDIA_MAX_FILE_SIZE_BYTES` | `5MB` | Upload size cap |
| `SEED_DEFAULT_USERS_ENABLED` | `false` | Leave `false` in production — enabling it creates an `admin`/`1234` account |

Flyway runs automatically on startup (`spring.flyway.enabled=true`);
Hibernate is set to `ddl-auto=validate` in `prod`, so it only checks the
schema matches the entities rather than modifying it — migrations are
the sole source of schema changes in production.

### Frontend build

```
cd frontend
npm run build
```

This produces both a browser bundle and an SSR server bundle
(`dist/kishoreganj-somoy-frontend/`). **Static file hosting is not
enough** — the public site is rendered per request by a Node process:

```
node dist/kishoreganj-somoy-frontend/server/server.mjs
```

Run this under a process manager (PM2, systemd, etc.) and put it behind
a reverse proxy (Nginx or similar) that also terminates TLS and proxies
`/api/**` to the backend. The admin CMS and `/login` are excluded from
SSR and render entirely client-side.

### Deployment checklist

1. Provision the MySQL database and set the `DB_*` env vars.
2. Set `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `SITE_URL`.
3. Point `MEDIA_UPLOAD_DIR` at a persistent volume/disk.
4. Start the backend with `SPRING_PROFILES_ACTIVE=prod` — Flyway migrates
   the schema automatically.
5. Build the frontend (`npm run build`) and run the SSR server under a
   process manager.
6. Put a reverse proxy in front of both processes; obtain a TLS
   certificate for the real domain.
7. Confirm DNS points at the server, then verify `CORS_ALLOWED_ORIGINS`
   and `SITE_URL` match the live domain exactly.
