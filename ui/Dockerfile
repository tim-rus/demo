FROM node:22-alpine AS build

WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM lighttpd:1.4-alpine AS runner

COPY --from=build /src/dist /var/www/localhost/htdocs/
