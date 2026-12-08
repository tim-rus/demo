FROM node:24-alpine AS deps
WORKDIR /app
COPY monitor/ui/package.json monitor/ui/package-lock.json ./
RUN npm ci

FROM node:24-alpine AS builder
WORKDIR /app
ARG VITE_MONITOR_UI_API_BASE_URL
ENV VITE_MONITOR_UI_API_BASE_URL=${VITE_MONITOR_UI_API_BASE_URL}
COPY --from=deps /app/node_modules ./node_modules
COPY monitor/ui/ ./
RUN npm run build

FROM sebp/lighttpd:latest AS runner
ENV MONITOR_UI_HOST=0.0.0.0 \
    MONITOR_UI_PORT=3001
COPY infra/configs/monitor-ui/lighttpd.conf.template /etc/lighttpd/monitor-ui.conf.template
COPY --from=builder /app/dist/ /var/www/localhost/htdocs/

USER lighttpd
EXPOSE 3001
CMD ["sh", "-c", "sed -e \"s/__HOST__/${MONITOR_UI_HOST}/\" -e \"s/__PORT__/${MONITOR_UI_PORT}/\" /etc/lighttpd/monitor-ui.conf.template > /tmp/lighttpd.conf && exec lighttpd -D -f /tmp/lighttpd.conf"]
