# ── Base ──
FROM node:24-alpine AS base
WORKDIR /app

# ── Dependencies ──
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# ── Development ──
FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=development
EXPOSE 8000
CMD ["npx", "tsx", "watch", "src/index.ts"]

# ── Build ──
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ── Production ──
FROM base AS production
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 hono
RUN adduser --system --uid 1001 hono

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder --chown=hono:hono /app/dist ./dist
COPY --from=builder /app/package.json ./

USER hono
EXPOSE 8000

CMD ["node", "dist/index.js"]
