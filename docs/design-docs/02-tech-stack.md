# 02 — Tech Stack

> Every dependency pinned to its latest stable version. Verified January 2026.

---

## Frontend

| Package | Version | Purpose |
|---|---|---|
| `next` | `16.1.x` | React meta-framework — SSR, routing, middleware, RSC |
| `react` | `19.x` | UI library (ships with Next.js 16) |
| `react-dom` | `19.x` | React DOM renderer |
| `typescript` | `5.7.x` | Type safety |
| `tailwindcss` | `4.1.x` | Utility-first CSS (CSS-based config in v4) |
| `@tailwindcss/vite` | `4.1.x` | Tailwind Vite plugin (Next.js 16 uses Turbopack/Vite) |
| `zustand` | `5.0.x` | Lightweight state management (admin UI) |
| `zod` | `4.3.x` | Schema validation (forms, API responses) |
| `react-markdown` | `10.1.x` | Markdown → React rendering |
| `remark-gfm` | `4.x` | GitHub Flavored Markdown support |
| `rehype-highlight` | `7.x` | Syntax highlighting for code blocks |
| `rehype-slug` | `6.x` | Heading anchor links |
| `date-fns` | `4.x` | Date formatting (lightweight, tree-shakeable) |

### Frontend Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| `@types/node` | `24.x` | Node.js type definitions |
| `@types/react` | `19.x` | React type definitions |
| `@types/react-dom` | `19.x` | React DOM type definitions |
| `eslint` | `9.x` | Linting |
| `eslint-config-next` | `16.1.x` | Next.js ESLint rules |

---

## Backend

| Package | Version | Purpose |
|---|---|---|
| `hono` | `4.11.x` | Ultrafast web framework (Web Standards based) |
| `@hono/node-server` | `1.19.x` | Node.js adapter for Hono |
| `@hono/zod-validator` | `0.5.x` | Zod integration for Hono request validation |
| `drizzle-orm` | `0.45.x` | Type-safe SQL ORM (zero runtime dependencies) |
| `postgres` | `3.4.x` | PostgreSQL driver (`postgres.js` — fastest Node.js PG driver) |
| `minio` | `8.0.x` | MinIO S3-compatible client SDK |
| `zod` | `4.3.x` | Schema validation (shared with frontend types) |
| `jose` | `6.x` | JWT signing/verification (Web Standards, no native deps) |
| `@node-rs/argon2` | `2.x` | Argon2id password hashing (native, fast) |
| `nanoid` | `5.x` | Collision-resistant unique ID generation (for slugs) |
| `dotenv` | `16.x` | Environment variable loading |
| `typescript` | `5.7.x` | Type safety |

### Backend Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| `drizzle-kit` | `0.30.x` | Drizzle migration CLI |
| `tsx` | `4.x` | TypeScript execution (dev mode) |
| `@types/node` | `24.x` | Node.js type definitions |

---

## Infrastructure

| Tool | Version | Purpose |
|---|---|---|
| **Node.js** | `24.x LTS (Krypton)` | JavaScript runtime (Active LTS) |
| **PostgreSQL** | `18.1` | Relational database |
| **MinIO** | `RELEASE.2025-10-15` | S3-compatible object storage |
| **Caddy** | `2.10.2` | Reverse proxy + automatic HTTPS |
| **Docker** | `27.x` | Containerization |
| **Docker Compose** | `2.x` | Multi-container orchestration |

---

## Why These Choices

### Next.js 16 over alternatives
- Turbopack stable by default — faster builds than Webpack
- React Compiler built-in — automatic memoization
- Server Components — reduced client bundle, better SEO
- Middleware — subdomain routing without extra infrastructure

### Hono over Express/Fastify
- 3.5x faster than Express, comparable to Fastify
- Zero dependencies, ~12KB (`hono/tiny`)
- Built on Web Standards (Request/Response)
- First-class TypeScript support with typed routes
- Built-in Zod validator middleware

### Drizzle ORM over Prisma
- No Rust binary engine (smaller Docker images)
- SQL-like syntax (predictable queries)
- Zero runtime overhead
- Automatic TypeScript inference from schema
- Faster cold starts (no binary to load)

### PostgreSQL 18 over alternatives
- Up to 3x I/O performance improvements (async I/O)
- `uuidv7()` built-in (better indexing for UUIDs)
- Virtual generated columns
- Battle-tested, production-grade

### Caddy over Nginx/Traefik
- Automatic HTTPS out of the box
- Human-readable config (Caddyfile)
- Built-in reverse proxy
- Zero-downtime reloads
- Post-quantum cryptography by default

### Zustand over Redux/Context
- ~1KB bundle size
- No boilerplate
- Works outside React components
- Built-in persistence middleware
- Sufficient for admin-only state

### Zod 4 over alternatives
- 14x faster string parsing than Zod 3
- `@zod/mini` at ~1.9KB gzipped for frontend
- First-class TypeScript inference
- Shared between frontend and backend

---

## Version Pinning Strategy

All dependencies are pinned to their minor version range (`~` prefix) in `package.json` to receive patch updates (bug fixes, security patches) while preventing unexpected breaking changes.

```jsonc
// Example
{
  "dependencies": {
    "next": "~16.1.0",
    "hono": "~4.11.0",
    "drizzle-orm": "~0.45.0"
  }
}
```

Docker images use exact tags (e.g., `postgres:18.1-alpine`, `caddy:2.10.2-alpine`) for reproducible builds.
