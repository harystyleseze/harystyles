# 06 — Frontend Pages & Routing

> Next.js 16 App Router with middleware-based subdomain routing.

---

## Subdomain Middleware

The `middleware.ts` file intercepts every request, reads the `Host` header, and rewrites the URL to the appropriate route group.

```typescript
// frontend/src/middleware.ts

import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') ?? '';
  const pathname = request.nextUrl.pathname;

  // Skip API routes and static files
  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }

  // Admin routes are not subdomain-based
  if (pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  // Subdomain detection
  const subdomain = hostname.split('.')[0];

  if (subdomain === 'iwrite') {
    return NextResponse.rewrite(new URL(`/iwrite${pathname}`, request.url));
  }

  if (subdomain === 'imind') {
    return NextResponse.rewrite(new URL(`/imind${pathname}`, request.url));
  }

  // Default: main site
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|images|fonts).*)'],
};
```

### Development

In development, use query parameters or custom headers to simulate subdomains:

```
http://localhost:3000/iwrite          → iwrite home
http://localhost:3000/imind           → imind home
http://localhost:3000/admin           → admin dashboard
```

The middleware can be configured to support both direct path access (dev) and subdomain rewriting (production).

---

## Route Map

### Main Site — `harystyles.com`

| Route | Page | Rendering | Description |
|---|---|---|---|
| `/` | `(main)/page.tsx` | Static (ISR) | Homepage — brand intro, two CTA cards |

### iwrite — `iwrite.harystyles.com`

| Route | Page | Rendering | Description |
|---|---|---|---|
| `/` | `(iwrite)/page.tsx` | SSR | Home — latest posts + featured piece |
| `/essays` | `(iwrite)/essays/page.tsx` | SSR | All essays with pagination |
| `/essays/:slug` | `(iwrite)/essays/[slug]/page.tsx` | SSR | Single essay (full markdown) |
| `/poetry` | `(iwrite)/poetry/page.tsx` | SSR | All poems with pagination |
| `/poetry/:slug` | `(iwrite)/poetry/[slug]/page.tsx` | SSR | Single poem (special typography) |
| `/about` | `(iwrite)/about/page.tsx` | Static | About the writer |

### imind — `imind.harystyles.com`

| Route | Page | Rendering | Description |
|---|---|---|---|
| `/` | `(imind)/page.tsx` | SSR | Home — latest articles + featured insight |
| `/ai` | `(imind)/[category]/page.tsx` | SSR | AI articles listing |
| `/startups` | `(imind)/[category]/page.tsx` | SSR | Startups articles listing |
| `/systems` | `(imind)/[category]/page.tsx` | SSR | Systems articles listing |
| `/ai/:slug` | `(imind)/[category]/[slug]/page.tsx` | SSR | Single AI article |
| `/startups/:slug` | `(imind)/[category]/[slug]/page.tsx` | SSR | Single Startups article |
| `/systems/:slug` | `(imind)/[category]/[slug]/page.tsx` | SSR | Single Systems article |
| `/about` | `(imind)/about/page.tsx` | Static | About — credentials, background |
| `/work-with-me` | `(imind)/work-with-me/page.tsx` | Static | Consulting, collaborations |

### Admin — `harystyles.com/admin`

| Route | Page | Rendering | Description |
|---|---|---|---|
| `/admin/login` | `admin/login/page.tsx` | Client | Login form |
| `/admin` | `admin/page.tsx` | Client | Dashboard — post stats, recent activity |
| `/admin/posts` | `admin/posts/page.tsx` | Client | Posts list — filter, search, sort |
| `/admin/posts/new` | `admin/posts/new/page.tsx` | Client | Create post — editor + metadata form |
| `/admin/posts/:id/edit` | `admin/posts/[id]/edit/page.tsx` | Client | Edit post — editor + metadata form |
| `/admin/media` | `admin/media/page.tsx` | Client | Media library — upload, browse, delete |
| `/admin/tags` | `admin/tags/page.tsx` | Client | Tag management — CRUD |

---

## Layout Hierarchy

```
RootLayout (layout.tsx)
├── fonts, meta, base styles
│
├── (main)/layout.tsx                 → Main site layout
│   └── (main)/page.tsx              → Homepage
│
├── (iwrite)/layout.tsx              → iwrite layout (serif fonts, warm tones)
│   ├── IwriteHeader
│   ├── children (page content)
│   └── IwriteFooter
│
├── (imind)/layout.tsx               → imind layout (sans-serif, technical)
│   ├── ImindHeader
│   ├── children (page content)
│   └── ImindFooter
│
└── admin/layout.tsx                 → Admin layout (sidebar, functional)
    ├── auth check (redirect to /admin/login if unauthenticated)
    ├── Sidebar
    ├── Topbar
    └── children (admin pages)
```

---

## Page Details

### Homepage (`harystyles.com`)

```
┌──────────────────────────────────────┐
│           HARYSTYLES LOGO            │
│                                      │
│   Building systems that function.    │
│   Writing stories that resonate.     │
│                                      │
│  ┌──────────────┐ ┌──────────────┐   │
│  │   iwrite     │ │    imind     │   │
│  │  The Soul    │ │   The Mind   │   │
│  │              │ │              │   │
│  │ Essays &     │ │ AI, Startups │   │
│  │ Poetry       │ │ & Systems   │   │
│  │              │ │              │   │
│  │  [Enter →]   │ │  [Enter →]  │   │
│  └──────────────┘ └──────────────┘   │
│                                      │
│         Footer / Social links        │
└──────────────────────────────────────┘
```

### iwrite Home

```
┌──────────────────────────────────────┐
│  iwrite logo   Essays  Poetry  About │  ← IwriteHeader
│──────────────────────────────────────│
│                                      │
│        ┌──────────────────┐          │
│        │  Featured Essay  │          │  ← FeaturedPiece
│        │  Title + excerpt │          │
│        │  [Read →]        │          │
│        └──────────────────┘          │
│                                      │
│  Latest                              │
│  ┌─────────┐ ┌─────────┐            │
│  │ Essay   │ │ Poem    │ ...        │  ← Mixed feed
│  │ card    │ │ card    │            │
│  └─────────┘ └─────────┘            │
│                                      │
│  [← Prev]            [Next →]       │  ← Pagination
│                                      │
│  Subscribe to iwrite    [email] [→]  │  ← IwriteFooter
└──────────────────────────────────────┘
```

### imind Home

```
┌──────────────────────────────────────┐
│  imind logo   AI  Startups  Systems  │  ← ImindHeader
│               About  Work With Me    │
│──────────────────────────────────────│
│                                      │
│  ┌──────────────────────────────┐    │
│  │     Featured Article         │    │  ← FeaturedInsight
│  │     Title + excerpt + badge  │    │
│  │     [Read →]                 │    │
│  └──────────────────────────────┘    │
│                                      │
│  [All] [AI] [Startups] [Systems]     │  ← CategoryNav tabs
│                                      │
│  ┌──────────┐ ┌──────────┐          │
│  │ Article  │ │ Article  │ ...      │  ← ArticleCard grid
│  │ AI badge │ │ Systems  │          │
│  └──────────┘ └──────────┘          │
│                                      │
│  [← Prev]            [Next →]       │
│                                      │
│  Subscribe  |  Work with me          │  ← ImindFooter
└──────────────────────────────────────┘
```

### Single Post View (Essay/Poem/Article)

```
┌──────────────────────────────────────┐
│  [Header - pillar specific]          │
│──────────────────────────────────────│
│                                      │
│  Cover Image (if present)            │
│                                      │
│  Title                               │
│  Published date  ·  X min read       │
│  Tags: [tag1] [tag2]                 │
│                                      │
│  ──────────────────────              │
│                                      │
│  Markdown content rendered here      │
│  with proper typography, code        │
│  blocks, images, links, etc.         │
│                                      │
│  ──────────────────────              │
│                                      │
│  Author: Harystyles                  │
│  Share: [Copy link]                  │
│                                      │
│  [Footer - pillar specific]          │
└──────────────────────────────────────┘
```

**Poem-specific rendering:** Poems use centered text alignment, increased line-height, italic emphasis, and a narrower max-width for a more intimate reading experience.

---

## Data Fetching

### Public Pages (Server Components)

```typescript
// Example: iwrite essays page
// (iwrite)/essays/page.tsx

export default async function EssaysPage({ searchParams }) {
  const page = searchParams.page ?? 1;

  const response = await fetch(
    `${process.env.BACKEND_URL}/api/v1/iwrite/posts?type=essay&page=${page}`,
    { next: { revalidate: 60 } }  // ISR: revalidate every 60 seconds
  );

  const { data, pagination } = await response.json();

  return (
    <section>
      <h1>Essays</h1>
      {data.map(post => <EssayCard key={post.id} post={post} />)}
      <Pagination {...pagination} />
    </section>
  );
}
```

### Admin Pages (Client Components)

Admin pages use client-side fetching with the auth token from Zustand store.

```typescript
// Example: admin posts page
// admin/posts/page.tsx
'use client';

export default function AdminPostsPage() {
  const { data, isLoading } = usePosts({ pillar, status, page });

  // ... render PostList with filters
}
```

---

## SEO

Each public page exports `generateMetadata()` for dynamic meta tags:

```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await getPost(params.slug);
  return {
    title: `${post.title} — iwrite by Harystyles`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImageUrl ? [post.coverImageUrl] : [],
    },
  };
}
```
