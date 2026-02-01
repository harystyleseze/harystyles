# 01 — Architecture Overview

> System architecture for the Harystyles platform — a self-hosted, Dockerized content platform with two creative pillars.

---

## Design Principles

1. **Minimal complexity** — No over-engineering. Every component earns its place.
2. **Self-contained** — Zero external API calls. Everything runs inside Docker Compose.
3. **Performance first** — Fast page loads, efficient queries, minimal bundle sizes.
4. **Secure by default** — Input validation everywhere, parameterized queries, JWT auth, CORS lockdown.
5. **Separation of concerns** — Frontend, backend, database, and storage are independent services.
6. **Content-native** — Markdown is the source of truth. Rendering is faithful and beautiful.

---

## System Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                        Docker Compose                            │
│                                                                  │
│  ┌──────────┐     ┌──────────────┐     ┌───────────────┐        │
│  │  Caddy    │────▶│   Frontend   │     │   Backend     │        │
│  │  Reverse  │     │  (Next.js)   │────▶│   (Hono)      │        │
│  │  Proxy    │────▶│  Port 3000   │     │   Port 8000   │        │
│  │  :80/:443 │     └──────────────┘     └───────┬───────┘        │
│  └──────────┘                                   │                │
│       │                                    ┌────┴────┐           │
│       │                                    │         │           │
│       │                              ┌─────▼──┐  ┌──▼──────┐    │
│       │                              │ Postgres│  │  MinIO  │    │
│       │                              │  :5432  │  │  :9000  │    │
│       └─────────────────────────────▶│         │  │  :9001  │    │
│                                      └────────┘  └─────────┘    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Request Flow

```
Browser → Caddy (TLS termination + routing)
  ├── harystyles.com/*           → Frontend (Next.js)
  ├── iwrite.harystyles.com/*    → Frontend (Next.js)
  ├── imind.harystyles.com/*     → Frontend (Next.js)
  ├── */api/*                    → Backend (Hono)
  └── media.harystyles.com/*     → MinIO (object storage)
```

### Data Flow

```
Public page request:
  Browser → Caddy → Next.js (Server Component) → Hono API → PostgreSQL → Response

Admin CRUD:
  Browser → Caddy → Next.js (Client Component) → Hono API → PostgreSQL/MinIO → Response

File upload:
  Browser → Caddy → Next.js (Client) → Hono API → MinIO → URL stored in PostgreSQL
```

---

## Services

| Service | Role | Port | Image/Runtime |
|---|---|---|---|
| **Caddy** | Reverse proxy, TLS, subdomain routing | 80, 443 | `caddy:2.10.2-alpine` |
| **Frontend** | SSR, static pages, admin UI | 3000 | Next.js 16.1 on Node.js 24 LTS |
| **Backend** | REST API, auth, business logic | 8000 | Hono 4.11 on Node.js 24 LTS |
| **PostgreSQL** | Persistent data store | 5432 | `postgres:18.1-alpine` |
| **MinIO** | Object/file storage (S3-compatible) | 9000, 9001 | Built from source or `cgr.dev/chainguard/minio` |

---

## Subdomain Strategy

Caddy handles subdomain routing and forwards to the Next.js frontend. Next.js middleware detects the `Host` header and renders the appropriate layout/content:

| Subdomain | Next.js Route Group | Layout |
|---|---|---|
| `harystyles.com` | `(main)` | Main homepage layout |
| `iwrite.harystyles.com` | `(iwrite)` | Literary/creative layout |
| `imind.harystyles.com` | `(imind)` | Technical/analytical layout |
| `harystyles.com/admin` | `admin` | Admin dashboard layout |

---

## Security Model

- **Authentication**: JWT tokens (access + refresh) for admin routes only
- **Password hashing**: Argon2id via `@node-rs/argon2`
- **CORS**: Locked to known origins (`harystyles.com` and subdomains)
- **Input validation**: Zod schemas on every API endpoint (request body, params, query)
- **SQL injection**: Prevented by Drizzle ORM parameterized queries
- **XSS**: React's default escaping + react-markdown's safe rendering (no `dangerouslySetInnerHTML`)
- **CSRF**: SameSite cookies + Origin header validation
- **Rate limiting**: Hono middleware on auth endpoints
- **File uploads**: MIME type validation, file size limits, MinIO bucket policies

---

## Content Model Summary

The platform serves two distinct pillars with different content types but a shared storage model.

### iwrite — The Creative Space

| Content Type | Description | Typical Length |
|---|---|---|
| **Essay** | Long-form reflections on life, growth, human behavior | 800–3000 words |
| **Poem** | Short standalone pieces — introspective, emotional | 50–500 words |

### imind — The Thinking Space

| Content Type | Category | Scope |
|---|---|---|
| **Article** | **AI** | Machine learning, AI models, privacy, ethics, applied AI |
| **Article** | **Startups** | Building products, founder experiences, developer learnings, growth |
| **Article** | **Systems** | Hardware, distributed systems, blockchain, DeFi protocols, ZK proofs, TEEs |

### Extensibility

New topics (e.g., zero-knowledge proofs, trusted execution environments) slot into existing categories without schema changes. Tags provide cross-cutting discovery across categories and pillars.

---

## Key Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Single frontend app | Next.js with middleware-based subdomain routing | Avoids duplicating code across three separate apps |
| Single `posts` table | Discriminated by `pillar` and `content_type` columns | Content structure is identical; only presentation differs |
| Server Components for public pages | Next.js 16 RSC | Better SEO, faster initial load, reduced client JS |
| Client Components for admin | Interactive CRUD needs | Rich editing, file uploads, real-time preview |
| Hono over Express | Ultrafast, typed, zero dependencies | Lighter, faster, built on Web Standards |
| Drizzle over Prisma | SQL-like API, zero runtime overhead | No binary engine, smaller Docker images, type-safe |
| Caddy over Nginx | Automatic HTTPS, simpler config | Less config, built-in TLS, modern defaults |
| Markdown as content format | Standard, portable, renderable | No vendor lock-in, works everywhere |
