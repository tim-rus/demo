FROM node:22-alpine AS build

WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN rm -rf dist && npm run build

FROM node:22-alpine AS runner

WORKDIR /app
COPY --from=build /src/dist ./dist

ENTRYPOINT ["node", "dist/index.js"]
