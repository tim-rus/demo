FROM ghcr.io/astral-sh/uv:python3.14-alpine AS build

WORKDIR /src
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-install-project
COPY src/ ./src/
RUN uv sync --frozen

FROM ghcr.io/astral-sh/uv:python3.14-alpine AS runner

WORKDIR /app
COPY --from=build /src/.venv .venv
COPY --from=build /src/src ./src
ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONPATH="/app/src:$PYTHONPATH"

ENTRYPOINT ["/app/.venv/bin/python", "-m", "helpdesk.server"]
