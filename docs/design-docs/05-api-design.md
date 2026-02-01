# 05 — API Design

> REST API served by Hono on port 8000. All endpoints prefixed with `/api/v1`.

---

## Base URL

```
Production:  https://harystyles.com/api/v1
Development: http://localhost:8000/api/v1
```

Caddy proxies `/api/*` requests from all subdomains to the backend.

---

## Response Format

All responses follow a consistent envelope:

```typescript
// Success
{
  "success": true,
  "data": T
}

// Success with pagination
{
  "success": true,
  "data": T[],
  "pagination": {
    "page": number,
    "limit": number,
    "total": number,
    "totalPages": number
  }
}

// Error
{
  "success": false,
  "error": {
    "code": string,
    "message": string
  }
}
```

---

## Authentication

Admin endpoints require a Bearer token in the `Authorization` header.

```
Authorization: Bearer <access_token>
```

- **Access token**: Short-lived (15 minutes), JWT signed with HS256
- **Refresh token**: Longer-lived (7 days), HttpOnly cookie

---

## Public Endpoints

No authentication required. Used by the frontend Server Components.

### iwrite

#### `GET /api/v1/iwrite/posts`

List published iwrite posts (essays + poems).

| Parameter | Location | Type | Default | Description |
|---|---|---|---|---|
| `type` | query | `essay` \| `poem` | — | Filter by content type |
| `tag` | query | string | — | Filter by tag slug |
| `page` | query | integer | `1` | Page number |
| `limit` | query | integer | `10` | Items per page (max 50) |
| `featured` | query | boolean | — | Only featured posts |

**Response:** Paginated list of posts (without full `content` — only `excerpt`).

```typescript
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "contentType": "essay",
      "title": "string",
      "slug": "string",
      "excerpt": "string",
      "coverImageUrl": "string | null",
      "featured": true,
      "readingTimeMinutes": 5,
      "tags": [{ "name": "string", "slug": "string" }],
      "publishedAt": "ISO-8601"
    }
  ],
  "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```

---

#### `GET /api/v1/iwrite/posts/:slug`

Get a single published iwrite post by slug (full content).

**Response:**

```typescript
{
  "success": true,
  "data": {
    "id": "uuid",
    "contentType": "essay",
    "title": "string",
    "slug": "string",
    "content": "markdown string",
    "excerpt": "string",
    "coverImageUrl": "string | null",
    "featured": true,
    "readingTimeMinutes": 5,
    "tags": [{ "name": "string", "slug": "string" }],
    "author": { "name": "string" },
    "publishedAt": "ISO-8601",
    "createdAt": "ISO-8601"
  }
}
```

**Errors:** `404` if slug not found or post not published.

---

### imind

#### `GET /api/v1/imind/posts`

List published imind articles.

| Parameter | Location | Type | Default | Description |
|---|---|---|---|---|
| `category` | query | `ai` \| `startups` \| `systems` | — | Filter by category |
| `tag` | query | string | — | Filter by tag slug |
| `page` | query | integer | `1` | Page number |
| `limit` | query | integer | `10` | Items per page (max 50) |
| `featured` | query | boolean | — | Only featured posts |

**Response:** Same structure as iwrite listing, with additional `category` field.

---

#### `GET /api/v1/imind/posts/:slug`

Get a single published imind article by slug (full content).

**Response:** Same structure as iwrite single post, with additional `category` field.

---

### Tags

#### `GET /api/v1/tags`

List all tags.

**Response:**

```typescript
{
  "success": true,
  "data": [
    { "id": "uuid", "name": "string", "slug": "string", "postCount": 5 }
  ]
}
```

---

#### `GET /api/v1/tags/:slug/posts`

Get published posts by tag, across both pillars.

| Parameter | Location | Type | Default | Description |
|---|---|---|---|---|
| `pillar` | query | `iwrite` \| `imind` | — | Filter by pillar |
| `page` | query | integer | `1` | Page number |
| `limit` | query | integer | `10` | Items per page |

---

### Subscribers

#### `POST /api/v1/subscribe`

Subscribe to a pillar newsletter.

**Request body:**

```typescript
{
  "email": "string (valid email)",
  "pillar": "iwrite" | "imind"
}
```

**Response:** `201 Created`

```typescript
{
  "success": true,
  "data": { "message": "Subscribed successfully" }
}
```

**Errors:** `409` if already subscribed to that pillar.

---

## Auth Endpoints

#### `POST /api/v1/auth/login`

Admin login.

**Request body:**

```typescript
{
  "email": "string",
  "password": "string"
}
```

**Response:** `200 OK`

```typescript
{
  "success": true,
  "data": {
    "accessToken": "jwt-string",
    "user": { "id": "uuid", "email": "string", "name": "string" }
  }
}
```

Sets `refreshToken` as HttpOnly cookie.

**Errors:** `401` for invalid credentials. Rate-limited to 5 attempts per minute.

---

#### `POST /api/v1/auth/refresh`

Refresh access token using refresh token cookie.

**Response:** `200 OK` — new access token + rotated refresh cookie.

**Errors:** `401` if refresh token is invalid/expired.

---

#### `POST /api/v1/auth/logout`

Clears the refresh token cookie.

---

## Admin Endpoints

All require valid JWT access token.

### Posts

#### `GET /api/v1/admin/posts`

List all posts (including drafts).

| Parameter | Location | Type | Default | Description |
|---|---|---|---|---|
| `pillar` | query | `iwrite` \| `imind` | — | Filter by pillar |
| `status` | query | `draft` \| `published` | — | Filter by status |
| `contentType` | query | `essay` \| `poem` \| `article` | — | Filter by type |
| `category` | query | `ai` \| `startups` \| `systems` | — | Filter by category |
| `search` | query | string | — | Search title/content |
| `page` | query | integer | `1` | Page number |
| `limit` | query | integer | `20` | Items per page |

---

#### `GET /api/v1/admin/posts/:id`

Get a single post by ID (includes draft content).

---

#### `POST /api/v1/admin/posts`

Create a new post.

**Request body:**

```typescript
{
  "pillar": "iwrite" | "imind",
  "contentType": "essay" | "poem" | "article",
  "category": "ai" | "startups" | "systems" | null,   // required if pillar=imind
  "title": "string",
  "slug": "string (optional, auto-generated from title if omitted)",
  "content": "string (markdown)",
  "excerpt": "string",
  "coverImageUrl": "string | null",
  "status": "draft" | "published",
  "featured": false,
  "tagIds": ["uuid", ...]                              // optional
}
```

**Response:** `201 Created` — the created post.

**Validation:**
- `title`: 1–300 characters
- `slug`: lowercase, alphanumeric + hyphens, 1–300 characters
- `content`: minimum 1 character
- `excerpt`: 1–500 characters
- If `pillar` is `imind`, `category` is required
- If `pillar` is `iwrite`, `contentType` must be `essay` or `poem`
- If `pillar` is `imind`, `contentType` must be `article`
- `reading_time_minutes` is auto-calculated from content length (avg 200 words/min)

---

#### `PUT /api/v1/admin/posts/:id`

Update an existing post. Same body as create (all fields optional — partial update).

**Response:** `200 OK` — the updated post.

---

#### `DELETE /api/v1/admin/posts/:id`

Delete a post and its tag associations.

**Response:** `200 OK`

```typescript
{ "success": true, "data": { "message": "Post deleted" } }
```

---

### Media

#### `GET /api/v1/admin/media`

List all uploaded media files.

| Parameter | Location | Type | Default | Description |
|---|---|---|---|---|
| `page` | query | integer | `1` | Page number |
| `limit` | query | integer | `20` | Items per page |

---

#### `POST /api/v1/admin/media/upload`

Upload a file to MinIO.

**Request:** `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | file | yes | The file to upload |
| `altText` | string | no | Alt text for accessibility |

**Validation:**
- Max file size: 10MB
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/svg+xml`, `application/pdf`

**Response:** `201 Created`

```typescript
{
  "success": true,
  "data": {
    "id": "uuid",
    "filename": "string",
    "url": "https://media.harystyles.com/uploads/2026/01/image.webp",
    "mimeType": "image/webp",
    "sizeBytes": 45321
  }
}
```

**Storage key format:** `uploads/{YYYY}/{MM}/{uuid}-{sanitized-filename}`

---

#### `DELETE /api/v1/admin/media/:id`

Delete a media file from MinIO and database.

---

### Tags

#### `GET /api/v1/admin/tags`

List all tags with post counts.

---

#### `POST /api/v1/admin/tags`

Create a tag.

```typescript
{ "name": "string" }  // slug auto-generated
```

---

#### `PUT /api/v1/admin/tags/:id`

Update a tag.

```typescript
{ "name": "string" }  // slug regenerated
```

---

#### `DELETE /api/v1/admin/tags/:id`

Delete a tag (cascades to remove from all posts).

---

## HTTP Status Codes

| Code | Meaning | When Used |
|---|---|---|
| `200` | OK | Successful read/update/delete |
| `201` | Created | Successful create |
| `400` | Bad Request | Validation failure |
| `401` | Unauthorized | Missing or invalid token |
| `403` | Forbidden | Valid token but insufficient permissions |
| `404` | Not Found | Resource doesn't exist |
| `409` | Conflict | Duplicate (email, slug, etc.) |
| `413` | Payload Too Large | File exceeds size limit |
| `415` | Unsupported Media Type | Invalid file type |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Unexpected server error |

---

## Error Codes

```typescript
// Standardized error codes for client handling
const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
```
