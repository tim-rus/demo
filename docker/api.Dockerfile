FROM node:22-alpine AS build

WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY src/ ./src/
COPY tsconfig.json ./
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app
COPY --from=build /src/dist ./dist

ENTRYPOINT ["node", "dist/index.js"]
