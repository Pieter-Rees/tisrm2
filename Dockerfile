# Payload 3.95 needs Node ^22.23.5, ^24.22.3 or >=26.13.1.
ARG NODE_VERSION=26.13-alpine
FROM node:${NODE_VERSION} AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* .npmrc ./
COPY vendor/braces ./vendor/braces
# Keep install moving even if a transitive package lags on engines.range
ENV NPM_CONFIG_ENGINE_STRICT=false
# Installs inside alpine so libsql and sharp get their musl binaries.
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
# The build never opens the database; Payload only needs a non-empty secret
# to load its config. This value exists in the builder stage only.
RUN PAYLOAD_SECRET=build-time-placeholder-not-used-at-runtime npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/build ./build
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/next.config.mjs ./next.config.mjs

# SQLite database and uploads live on a volume mounted at /data.
RUN mkdir -p /data/media && chown -R nextjs:nodejs /data
VOLUME ["/data"]

USER nextjs

EXPOSE 3011

ENV PORT=3011
ENV HOSTNAME="0.0.0.0"
ENV DATABASE_URL="file:/data/payload.db"
ENV MEDIA_DIR="/data/media"
# PAYLOAD_SECRET, CRON_SECRET and NEXT_PUBLIC_SERVER_URL come from the
# runtime environment (docker-compose / .env); the server refuses to start
# without PAYLOAD_SECRET.

CMD ["npm", "start"]
