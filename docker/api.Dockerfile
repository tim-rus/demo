FROM node:22-alpine AS build

WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN rm -rf dist && npm run build

FROM node:22-alpine AS runner

WORKDIR /app
COPY --from=build /src/dist ./dist
COPY --from=build /src/node_modules ./node_modules

ENTRYPOINT ["node", "dist/index.js"]
