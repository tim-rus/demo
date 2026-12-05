FROM golang:1.27-alpine AS build

WORKDIR /src
COPY go.mod ./
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/runner ./cmd/runner

FROM alpine:3.22

RUN apk add --no-cache ca-certificates \
    && adduser -D -u 10001 runner

WORKDIR /app
COPY --from=build /out/runner ./bin/runner

USER runner
ENTRYPOINT ["./bin/runner"]
