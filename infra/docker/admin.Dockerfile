FROM node:24-alpine AS deps
WORKDIR /app
COPY admin/package.json admin/package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY admin/ ./
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/logger-preload.cjs ./logger-preload.cjs

USER node
EXPOSE 3000
CMD ["sh", "-c", "HOSTNAME=${ADMIN_HOST:-0.0.0.0} PORT=${ADMIN_PORT:-3000} node --require ./logger-preload.cjs server.js"]
