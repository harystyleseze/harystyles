# 03 — Project Structure

> Complete file and folder layout. Two top-level directories: `frontend/` and `backend/`.

---

## Root

```
harystyles/
├── frontend/                    # Next.js 16 application
├── backend/                     # Hono API server
├── docker-compose.yml           # Orchestrates all services
├── docker-compose.dev.yml       # Development overrides
├── Caddyfile                    # Reverse proxy configuration
├── .env.example                 # Environment variable template
├── .gitignore
└── docs/
    ├── idea.md
    └── design-docs/             # This documentation
```

---

## Frontend (`frontend/`)

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx                       # Root layout (html, body, fonts)
│   │   ├── globals.css                      # Tailwind imports + CSS variables
│   │   ├── not-found.tsx                    # Global 404 page
│   │   │
│   │   ├── (main)/                          # harystyles.com routes
│   │   │   ├── layout.tsx                   # Main site layout
│   │   │   └── page.tsx                     # Homepage — hero, CTAs, intro
│   │   │
│   │   ├── (iwrite)/                        # iwrite.harystyles.com routes
│   │   │   ├── layout.tsx                   # iwrite layout (serif, warm)
│   │   │   ├── page.tsx                     # iwrite home — latest + featured
│   │   │   ├── essays/
│   │   │   │   ├── page.tsx                 # Essays listing
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx             # Single essay view
│   │   │   ├── poetry/
│   │   │   │   ├── page.tsx                 # Poetry listing
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx             # Single poem view
│   │   │   └── about/
│   │   │       └── page.tsx                 # iwrite about page
│   │   │
│   │   ├── (imind)/                         # imind.harystyles.com routes
│   │   │   ├── layout.tsx                   # imind layout (clean, technical)
│   │   │   ├── page.tsx                     # imind home — latest + featured
│   │   │   ├── [category]/                  # Dynamic: /ai, /startups, /systems
│   │   │   │   ├── page.tsx                 # Category listing
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx             # Single article view
│   │   │   ├── about/
│   │   │   │   └── page.tsx                 # imind about/credentials
│   │   │   └── work-with-me/
│   │   │       └── page.tsx                 # Consulting/collaboration
│   │   │
│   │   └── admin/                           # harystyles.com/admin routes
│   │       ├── layout.tsx                   # Admin layout (sidebar + topbar)
│   │       ├── page.tsx                     # Dashboard — stats overview
│   │       ├── login/
│   │       │   └── page.tsx                 # Admin login form
│   │       ├── posts/
│   │       │   ├── page.tsx                 # Posts list (filterable by pillar)
│   │       │   ├── new/
│   │       │   │   └── page.tsx             # Create new post
│   │       │   └── [id]/
│   │       │       └── edit/
│   │       │           └── page.tsx         # Edit existing post
│   │       ├── media/
│   │       │   └── page.tsx                 # Media library (upload, browse, delete)
│   │       └── tags/
│   │           └── page.tsx                 # Tag management (CRUD)
│   │
│   ├── components/
│   │   ├── shared/                          # Cross-pillar components
│   │   │   ├── MarkdownRenderer.tsx         # Markdown → React (react-markdown)
│   │   │   ├── Pagination.tsx               # Page navigation
│   │   │   ├── TagList.tsx                  # Tag chips/links
│   │   │   ├── ReadingTime.tsx              # "X min read" display
│   │   │   ├── ShareButtons.tsx             # Social share (no external APIs)
│   │   │   └── ScrollToTop.tsx              # Scroll behavior
│   │   │
│   │   ├── main/                            # Homepage components
│   │   │   ├── Hero.tsx                     # Brand hero section
│   │   │   ├── PillarCard.tsx               # CTA card for iwrite/imind
│   │   │   └── MainFooter.tsx               # Homepage footer
│   │   │
│   │   ├── iwrite/                          # iwrite-specific components
│   │   │   ├── IwriteHeader.tsx             # Navigation (Home, Essays, Poetry, About)
│   │   │   ├── IwriteFooter.tsx             # Footer with subscribe CTA
│   │   │   ├── EssayCard.tsx                # Essay preview card
│   │   │   ├── PoemCard.tsx                 # Poem preview card (compact)
│   │   │   ├── FeaturedPiece.tsx            # Hero-style featured post
│   │   │   └── PoemRenderer.tsx             # Special poem typography/layout
│   │   │
│   │   ├── imind/                           # imind-specific components
│   │   │   ├── ImindHeader.tsx              # Navigation (Home, AI, Startups, Systems, About)
│   │   │   ├── ImindFooter.tsx              # Footer with subscribe + work-with-me
│   │   │   ├── ArticleCard.tsx              # Article preview card
│   │   │   ├── CategoryNav.tsx              # Category filter tabs
│   │   │   ├── FeaturedInsight.tsx           # Hero-style featured article
│   │   │   └── RelatedArticles.tsx          # Related posts sidebar/section
│   │   │
│   │   ├── admin/                           # Admin components
│   │   │   ├── Sidebar.tsx                  # Admin sidebar navigation
│   │   │   ├── Topbar.tsx                   # Admin top bar (user, logout)
│   │   │   ├── PostEditor.tsx               # Markdown editor with live preview
│   │   │   ├── PostForm.tsx                 # Post metadata form (title, slug, etc.)
│   │   │   ├── PostList.tsx                 # Filterable/sortable posts table
│   │   │   ├── MediaUploader.tsx            # Drag-and-drop file upload
│   │   │   ├── MediaGrid.tsx                # Media library grid view
│   │   │   ├── TagManager.tsx               # Tag CRUD interface
│   │   │   └── DashboardStats.tsx           # Post counts, recent activity
│   │   │
│   │   └── ui/                              # Base UI primitives
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Textarea.tsx
│   │       ├── Select.tsx
│   │       ├── Modal.tsx
│   │       ├── Toast.tsx
│   │       ├── Badge.tsx
│   │       ├── Card.tsx
│   │       ├── Spinner.tsx
│   │       └── Table.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                           # API client (typed fetch wrapper)
│   │   ├── utils.ts                         # Shared utilities (cn, slugify, etc.)
│   │   ├── constants.ts                     # App-wide constants
│   │   └── reading-time.ts                  # Calculate reading time from content
│   │
│   ├── stores/
│   │   ├── auth.ts                          # Admin auth state (Zustand)
│   │   └── toast.ts                         # Toast notification state
│   │
│   ├── types/
│   │   ├── post.ts                          # Post, Essay, Poem, Article types
│   │   ├── tag.ts                           # Tag type
│   │   ├── media.ts                         # Media/upload type
│   │   └── api.ts                           # API response wrapper types
│   │
│   ├── hooks/
│   │   ├── use-posts.ts                     # Posts fetching hooks
│   │   ├── use-auth.ts                      # Auth state hook
│   │   ├── use-media.ts                     # Media operations hook
│   │   └── use-debounce.ts                  # Input debounce
│   │
│   └── middleware.ts                        # Subdomain detection + routing
│
├── public/
│   ├── fonts/                               # Self-hosted font files
│   └── images/
│       └── harystyles-logo.png              # Brand logo
│
├── next.config.ts                           # Next.js configuration
├── tsconfig.json
├── package.json
└── Dockerfile
```

---

## Backend (`backend/`)

```
backend/
├── src/
│   ├── index.ts                             # Entry point — starts Hono server
│   ├── app.ts                               # Hono app instance + global middleware
│   │
│   ├── routes/
│   │   ├── index.ts                         # Route aggregator
│   │   ├── auth.routes.ts                   # POST /auth/login, /auth/refresh
│   │   ├── public/
│   │   │   ├── iwrite.routes.ts             # GET /iwrite/posts, /iwrite/posts/:slug
│   │   │   └── imind.routes.ts              # GET /imind/posts, /imind/posts/:slug, /imind/posts/category/:cat
│   │   └── admin/
│   │       ├── posts.routes.ts              # CRUD /admin/posts
│   │       ├── media.routes.ts              # Upload/list/delete /admin/media
│   │       └── tags.routes.ts               # CRUD /admin/tags
│   │
│   ├── db/
│   │   ├── index.ts                         # Database connection (postgres.js + Drizzle)
│   │   ├── schema.ts                        # Drizzle table definitions
│   │   ├── seed.ts                          # Initial admin user seeding
│   │   └── migrations/                      # Auto-generated by drizzle-kit
│   │       └── ...
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts               # JWT verification middleware
│   │   ├── cors.middleware.ts               # CORS configuration
│   │   └── rate-limit.middleware.ts          # Rate limiting for auth endpoints
│   │
│   ├── services/
│   │   ├── post.service.ts                  # Post CRUD business logic
│   │   ├── tag.service.ts                   # Tag CRUD business logic
│   │   ├── media.service.ts                 # MinIO upload/delete logic
│   │   └── auth.service.ts                  # Login, token generation, refresh
│   │
│   ├── validators/
│   │   ├── post.validator.ts                # Zod schemas for post operations
│   │   ├── tag.validator.ts                 # Zod schemas for tag operations
│   │   ├── media.validator.ts               # Zod schemas for media operations
│   │   └── auth.validator.ts                # Zod schemas for auth operations
│   │
│   ├── lib/
│   │   ├── minio.ts                         # MinIO client initialization
│   │   ├── jwt.ts                           # JWT sign/verify helpers (jose)
│   │   ├── hash.ts                          # Argon2id hash/verify
│   │   └── slug.ts                          # Slug generation utility
│   │
│   └── types/
│       ├── index.ts                         # Shared types
│       └── env.ts                           # Environment variable types
│
├── drizzle.config.ts                        # Drizzle Kit configuration
├── tsconfig.json
├── package.json
└── Dockerfile
```

---

## Key Structural Decisions

| Decision | Rationale |
|---|---|
| Route groups `(main)`, `(iwrite)`, `(imind)` | Next.js route groups don't affect URL paths but allow separate layouts per subdomain |
| `components/` split by context | Each pillar has its own components with distinct styling; shared components prevent duplication |
| `services/` in backend | Business logic separated from route handlers for testability |
| `validators/` in backend | Zod schemas co-located by domain, reusable across routes |
| `stores/` only for admin | Public pages use Server Components (no client state needed) |
| `types/` in both frontend and backend | Each side defines its own types; API contract is the bridge |
| `middleware.ts` at `src/` root | Next.js convention for middleware — runs on every request |
