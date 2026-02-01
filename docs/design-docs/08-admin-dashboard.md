# 08 — Admin Dashboard

> A functional admin interface for managing content across both pillars. No frills — just effective CRUD.

---

## Access

- **URL:** `harystyles.com/admin`
- **Auth:** Email + password login → JWT token
- **Single admin or small team** — no role-based permissions (not needed yet)

---

## Layout

```
┌──────────────────────────────────────────────────────┐
│  ┌──────────┐  ┌────────────────────────────────┐    │
│  │          │  │  Topbar                    [↪]  │    │
│  │ Sidebar  │  ├────────────────────────────────┤    │
│  │          │  │                                │    │
│  │ Dashboard│  │                                │    │
│  │ Posts    │  │    Main Content Area           │    │
│  │ Media    │  │                                │    │
│  │ Tags     │  │                                │    │
│  │          │  │                                │    │
│  │          │  │                                │    │
│  │ ──────── │  │                                │    │
│  │ Logout   │  │                                │    │
│  │          │  │                                │    │
│  └──────────┘  └────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
```

### Sidebar Navigation

| Item | Icon | Route | Description |
|---|---|---|---|
| Dashboard | grid | `/admin` | Stats overview |
| Posts | file-text | `/admin/posts` | Content management |
| Media | image | `/admin/media` | File library |
| Tags | tag | `/admin/tags` | Tag management |
| — | — | — | Divider |
| Visit Site | external-link | `harystyles.com` | Opens main site |
| Logout | log-out | — | Clears session |

### Topbar

- Left: Current page title (e.g., "Posts", "Dashboard")
- Right: Admin name + logout button

---

## Pages

### Login (`/admin/login`)

```
┌──────────────────────────────┐
│                              │
│       HARYSTYLES LOGO        │
│                              │
│   ┌──────────────────────┐   │
│   │  Email               │   │
│   └──────────────────────┘   │
│   ┌──────────────────────┐   │
│   │  Password            │   │
│   └──────────────────────┘   │
│                              │
│   [ Sign In ]                │
│                              │
│   Error message appears here │
│                              │
└──────────────────────────────┘
```

- Centered card on full page (no sidebar)
- Error messages inline (red text below form)
- Redirect to `/admin` on success
- Redirect to `/admin/login` if unauthenticated on any admin page

---

### Dashboard (`/admin`)

Overview of content across both pillars.

```
┌────────────────────────────────────────────────┐
│  Dashboard                                     │
│                                                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Total    │ │ Published│ │ Drafts   │       │
│  │ Posts    │ │          │ │          │       │
│  │   24     │ │   18     │ │    6     │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│                                                │
│  ┌──────────────┐ ┌──────────────┐             │
│  │ iwrite       │ │ imind        │             │
│  │ Essays: 8    │ │ AI: 5        │             │
│  │ Poems: 4     │ │ Startups: 4  │             │
│  │              │ │ Systems: 3   │             │
│  └──────────────┘ └──────────────┘             │
│                                                │
│  Recent Activity                               │
│  ─────────────────────────────                 │
│  • "On Building" — Essay — Published 2h ago    │
│  • "AI Ethics" — Article — Draft — Updated 5h  │
│  • "Growth" — Poem — Published 1d ago          │
│                                                │
│  [ + New Post ]                                │
│                                                │
└────────────────────────────────────────────────┘
```

**Data fetched:** `GET /api/v1/admin/posts` with aggregation on the frontend (counts by pillar, type, status).

---

### Posts List (`/admin/posts`)

```
┌────────────────────────────────────────────────────────┐
│  Posts                              [ + New Post ]     │
│                                                        │
│  Filters:                                              │
│  [All Pillars ▾] [All Types ▾] [All Status ▾] [Search]│
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ Title          │ Pillar │ Type   │ Status │ Date │  │
│  │────────────────┼────────┼────────┼────────┼──────│  │
│  │ On Building    │ iwrite │ Essay  │ ✓ Pub  │ Jan 5│  │
│  │ AI Ethics 2026 │ imind  │ Article│ Draft  │ Jan 3│  │
│  │ Growth         │ iwrite │ Poem   │ ✓ Pub  │ Jan 1│  │
│  │ DeFi Protocols │ imind  │ Article│ Draft  │ Dec  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  Showing 1-20 of 24          [← Prev] [Next →]        │
│                                                        │
└────────────────────────────────────────────────────────┘
```

**Features:**
- Filter by pillar, content type, status
- Search by title
- Sortable columns (date, title)
- Click row → navigate to `/admin/posts/:id/edit`
- Status shown as colored badge: green for published, gray for draft
- Pillar shown as colored badge: gold for iwrite, navy for imind

---

### Create/Edit Post (`/admin/posts/new` and `/admin/posts/:id/edit`)

The post editor is the core of the admin. Two-column layout: metadata on the left, editor on the right.

```
┌──────────────────────────────────────────────────────────────┐
│  New Post                         [Save Draft] [Publish]     │
│                                                              │
│  ┌─────────────────────┐  ┌──────────────────────────────┐   │
│  │ Metadata             │  │ Content Editor               │   │
│  │                     │  │                              │   │
│  │ Pillar:             │  │ ┌──────────────────────────┐ │   │
│  │ [iwrite ▾]          │  │ │                          │ │   │
│  │                     │  │ │  Markdown editor area    │ │   │
│  │ Content Type:       │  │ │                          │ │   │
│  │ [Essay ▾]           │  │ │  Write your content      │ │   │
│  │                     │  │ │  in markdown here...     │ │   │
│  │ Category:           │  │ │                          │ │   │
│  │ (only if imind)     │  │ │                          │ │   │
│  │ [AI ▾]              │  │ │                          │ │   │
│  │                     │  │ └──────────────────────────┘ │   │
│  │ Title:              │  │                              │   │
│  │ [______________]    │  │ [Editor] [Preview]           │   │
│  │                     │  │                              │   │
│  │ Slug:               │  │ ┌──────────────────────────┐ │   │
│  │ [auto-generated]    │  │ │                          │ │   │
│  │                     │  │ │  Live markdown preview   │ │   │
│  │ Excerpt:            │  │ │  rendered with the same  │ │   │
│  │ [______________]    │  │ │  MarkdownRenderer used   │ │   │
│  │ [______________]    │  │ │  on the public site      │ │   │
│  │                     │  │ │                          │ │   │
│  │ Cover Image:        │  │ └──────────────────────────┘ │   │
│  │ [Upload / Select]   │  │                              │   │
│  │ (opens media lib)   │  │                              │   │
│  │                     │  │                              │   │
│  │ Tags:               │  │                              │   │
│  │ [tag1] [tag2] [+]   │  │                              │   │
│  │                     │  │                              │   │
│  │ Featured: [ ]       │  │                              │   │
│  │                     │  │                              │   │
│  └─────────────────────┘  └──────────────────────────────┘   │
│                                                              │
│  Reading time: ~5 min (auto-calculated)                      │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

**Editor behavior:**
- Plain `<textarea>` with monospace font for writing markdown
- Toggle between "Editor" and "Preview" tabs
- Preview uses the same `MarkdownRenderer` component as public pages
- Slug auto-generates from title (can be manually edited)
- Reading time auto-calculates from content length (~200 words/min)
- Cover image opens a modal to select from media library or upload new
- Tags shown as removable chips; click `+` to add from existing tags or create new
- Pillar selection dynamically shows/hides category and content type fields

**Conditional fields:**
- If `pillar = iwrite`: show content type (Essay / Poem), hide category
- If `pillar = imind`: content type locked to "Article", show category (AI / Startups / Systems)

**Save states:**
- "Save Draft" — saves with `status: draft`
- "Publish" — saves with `status: published`, sets `published_at` if first publish
- "Update" — on edit page, saves changes preserving current status
- Unsaved changes warning if navigating away

---

### Media Library (`/admin/media`)

```
┌──────────────────────────────────────────────────┐
│  Media Library                 [ Upload Files ]  │
│                                                  │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│  │      │ │      │ │      │ │      │            │
│  │ img  │ │ img  │ │ img  │ │ img  │            │
│  │      │ │      │ │      │ │      │            │
│  │ name │ │ name │ │ name │ │ name │            │
│  │ 245K │ │ 1.2M │ │ 89K  │ │ 3.1M │            │
│  │ [🗑] │ │ [🗑] │ │ [🗑] │ │ [🗑] │            │
│  └──────┘ └──────┘ └──────┘ └──────┘            │
│                                                  │
│  ┌──────┐ ┌──────┐                               │
│  │      │ │      │                               │
│  │ img  │ │ pdf  │                               │
│  │      │ │      │                               │
│  └──────┘ └──────┘                               │
│                                                  │
│  Showing 1-20 of 6          [← Prev] [Next →]   │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Features:**
- Grid view of all uploaded files
- Click "Upload Files" → drag-and-drop modal or file picker
- Click a media item → modal with details: filename, size, URL, alt text (editable)
- Copy URL button for pasting into markdown content
- Delete with confirmation
- File type icons for non-image files (PDFs)

**Upload flow:**
1. User selects file(s) via drag-and-drop or file picker
2. Frontend validates: file type, file size (max 10MB)
3. `POST /api/v1/admin/media/upload` with `multipart/form-data`
4. Backend validates, uploads to MinIO, creates DB record
5. Returns URL — user can copy and paste into post content

---

### Tags Management (`/admin/tags`)

```
┌──────────────────────────────────────────────┐
│  Tags                          [ + New Tag ] │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │ Name          │ Slug     │ Posts │ 🗑 │    │
│  │───────────────┼──────────┼───────┼───│    │
│  │ Machine Learn │ machine..│   3   │ 🗑 │    │
│  │ DeFi          │ defi     │   5   │ 🗑 │    │
│  │ Growth        │ growth   │   2   │ 🗑 │    │
│  │ Blockchain    │ blockch..│   4   │ 🗑 │    │
│  └──────────────────────────────────────┘    │
│                                              │
│  Click a tag name to edit inline.            │
│                                              │
└──────────────────────────────────────────────┘
```

**Features:**
- Table view with name, slug, post count
- Click tag name → inline edit (updates name + regenerates slug)
- Delete button with confirmation (warns if tag is used on posts)
- "New Tag" opens inline row at top for creating

---

## Auth Flow

```
1. User visits /admin → middleware checks for access token in Zustand store
2. No token → redirect to /admin/login
3. User enters email + password → POST /api/v1/auth/login
4. Backend verifies credentials → returns access token + sets refresh cookie
5. Frontend stores access token in Zustand (memory only, not localStorage)
6. All admin API calls include Authorization: Bearer <token>
7. On 401 response → attempt token refresh via POST /api/v1/auth/refresh
8. If refresh succeeds → retry original request with new token
9. If refresh fails → redirect to /admin/login
10. Logout → POST /api/v1/auth/logout → clear Zustand + redirect to login
```

**Security notes:**
- Access token stored in memory (Zustand) — never in localStorage/sessionStorage
- Refresh token in HttpOnly, Secure, SameSite=Strict cookie
- Access token expires in 15 minutes
- Refresh token expires in 7 days
- Refresh token rotation: each refresh issues a new refresh token

---

## Form Validation

All admin forms validate using Zod schemas (same schemas used on backend).

```typescript
// Shared validation example
import { z } from 'zod';

export const createPostSchema = z.object({
  pillar: z.enum(['iwrite', 'imind']),
  contentType: z.enum(['essay', 'poem', 'article']),
  category: z.enum(['ai', 'startups', 'systems']).nullable(),
  title: z.string().min(1).max(300),
  slug: z.string().min(1).max(300).regex(/^[a-z0-9-]+$/).optional(),
  content: z.string().min(1),
  excerpt: z.string().min(1).max(500),
  coverImageUrl: z.string().url().nullable().optional(),
  status: z.enum(['draft', 'published']),
  featured: z.boolean().default(false),
  tagIds: z.array(z.string().uuid()).optional(),
}).refine(
  (data) => data.pillar !== 'imind' || data.category !== null,
  { message: 'Category is required for imind articles', path: ['category'] }
).refine(
  (data) => data.pillar !== 'iwrite' || ['essay', 'poem'].includes(data.contentType),
  { message: 'iwrite only supports essays and poems', path: ['contentType'] }
).refine(
  (data) => data.pillar !== 'imind' || data.contentType === 'article',
  { message: 'imind only supports articles', path: ['contentType'] }
);
```

---

## State Management

Admin uses Zustand for:

1. **Auth store** — access token, user info, login/logout/refresh actions
2. **Toast store** — notification queue for success/error messages

```typescript
// stores/auth.ts
import { create } from 'zustand';

interface AuthState {
  accessToken: string | null;
  user: { id: string; email: string; name: string } | null;
  setAuth: (token: string, user: AuthState['user']) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setAuth: (accessToken, user) => set({ accessToken, user }),
  clearAuth: () => set({ accessToken: null, user: null }),
}));
```

Data fetching (posts, media, tags) uses standard `fetch` calls within React hooks — no additional data fetching library needed. `useSWR` or `react-query` would be overkill for the admin's scale.
