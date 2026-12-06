FROM node:22-alpine AS build

WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json .oxlintrc.json ./
COPY index.html ./
COPY public/ ./public/
COPY src/ ./src/
COPY components.json ./
RUN npm run build

FROM sebp/lighttpd:latest AS runner

EXPOSE 80
COPY --from=build /src/dist /var/www/localhost/htdocs/
