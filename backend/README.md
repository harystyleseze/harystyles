# Harystyles Backend

REST API for the Harystyles content platform. Handles authentication, content CRUD, media uploads, and newsletter subscriptions.

## Tech Stack

| Technology | Purpose |
|---|---|
| [Hono](https://hono.dev) 4.11 | Web framework (ultrafast, typed, Web Standards) |
| [Drizzle ORM](https://orm.drizzle.team) 0.45 | SQL-like ORM with zero runtime overhead |
| [PostgreSQL](https://www.postgresql.org) 18 | Relational database |
| [MinIO](https://min.io) | S3-compatible object storage for media |
| [Zod](https://zod.dev) | Request validation schemas |
| [jose](https://github.com/panva/jose) | JWT signing and verification |
| [@node-rs/argon2](https://github.com/nicolo-ribaudo/node-rs-argon2) | Password hashing (Argon2id) |
| [tsx](https://github.com/privatenumber/tsx) | TypeScript execution for development |

## Getting Started

### With Docker (recommended)

From the project root:

```bash
cp .env.example .env
# Fill in secrets

docker compose up backend postgres minio
```

### Standalone

Requires PostgreSQL and MinIO running locally.

```bash
cp .env.example .env.local
# Edit .env.local — see Environment Variables below

npm install
npm run db:migrate    # Apply migrations
npm run dev           # Start on http://localhost:8000
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `8000` |
| `NODE_ENV` | Environment (`development` / `production`) | — |
| `DATABASE_URL` | PostgreSQL connection string | — |
| `MINIO_ENDPOINT` | MinIO server hostname | — |
| `MINIO_PORT` | MinIO API port | `9000` |
| `MINIO_ACCESS_KEY` | MinIO access key | — |
| `MINIO_SECRET_KEY` | MinIO secret key | — |
| `MINIO_BUCKET` | MinIO bucket name | `harystyles` |
| `MINIO_PUBLIC_URL` | Public URL for serving media files | — |
| `JWT_SECRET` | Secret for signing access tokens | — |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | — |
| `ADMIN_EMAIL` | Admin user email (seeded on first run) | — |
| `ADMIN_PASSWORD` | Admin user password (seeded on first run) | — |
| `ADMIN_NAME` | Admin display name | — |
| `CORS_ORIGINS` | Comma-separated allowed origins | — |

## API Routes

All routes are prefixed with `/api/v1`.

### Public

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/auth/login` | Admin login (rate-limited) |
| `POST` | `/auth/refresh` | Refresh access token |
| `POST` | `/auth/logout` | Clear refresh token |
| `GET` | `/tags` | List all tags |
| `POST` | `/subscribe` | Newsletter subscription |

### iwrite (public)

| Method | Path | Description |
|---|---|---|
| `GET` | `/iwrite/posts` | List posts (filters: `contentType`, `tag`, `pillar`) |
| `GET` | `/iwrite/posts/:slug` | Get post by slug |

### imind (public)

| Method | Path | Description |
|---|---|---|
| `GET` | `/imind/posts` | List posts (filters: `category`) |
| `GET` | `/imind/posts/:slug` | Get post by slug |

### Admin (requires `Authorization: Bearer <token>`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/admin/posts` | List all posts (including drafts) |
| `GET` | `/admin/posts/:id` | Get post by ID |
| `POST` | `/admin/posts` | Create post |
| `PUT` | `/admin/posts/:id` | Update post |
| `DELETE` | `/admin/posts/:id` | Delete post |
| `GET` | `/admin/tags` | List tags |
| `POST` | `/admin/tags` | Create tag |
| `PUT` | `/admin/tags/:id` | Update tag |
| `DELETE` | `/admin/tags/:id` | Delete tag |
| `GET` | `/admin/media` | List media (paginated) |
| `POST` | `/admin/media/upload` | Upload file |
| `DELETE` | `/admin/media/:id` | Delete media |

## Database

### Schema

- **users** — Admin accounts (email, password hash, name)
- **posts** — Content entries discriminated by `pillar` (iwrite/imind) and `content_type` (essay/poem/article)
- **tags** — Content tags with slugs
- **post_tags** — Many-to-many junction table
- **media** — File upload metadata (MinIO storage keys)
- **subscribers** — Newsletter subscribers by pillar

### Operations

```bash
# Generate a new migration after schema changes
npm run db:generate

# Apply pending migrations
npm run db:migrate

# Open Drizzle Studio (database browser)
npm run db:studio
```

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server with hot-reload (`tsx watch`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server from `dist/` |
| `npm run db:generate` | Generate Drizzle migration files |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:studio` | Open Drizzle Studio GUI |
