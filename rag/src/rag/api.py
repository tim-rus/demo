import asyncio
import contextlib
from datetime import datetime, timezone
from contextlib import asynccontextmanager

from fastapi import FastAPI

from .nats import build_nats_url


def create_app(title: str, log, mcp, nats) -> FastAPI:
    mcp_app = mcp.http_app(path="/mcp")

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.nats = nats
        try:
            async with mcp_app.lifespan(app):
                yield
        finally:
            await nats.close()

    app = FastAPI(title=title, lifespan=lifespan)

    @app.get("/api/ping")
    def ping() -> dict[str, str]:
        return {"timestamp": datetime.now(timezone.utc).isoformat()}

    app.mount("/", mcp_app)
    return app
