import asyncio
import contextlib
from datetime import datetime, timezone
from contextlib import asynccontextmanager

from fastapi import FastAPI
from nats.aio.client import Client as NATS

from .nats import build_nats_url


def create_app(title: str, log, mcp, nats) -> FastAPI:
    nats_url = build_nats_url()
    mcp_app = mcp.http_app(path="/mcp")

    async def _connect_nats(nc: NATS) -> None:
        try:
            await nc.connect(servers=nats_url, max_reconnect_attempts=-1, reconnect_time_wait=2)
            log.info("nats connected", url=nats_url)
        except Exception as exc:
            log.error("nats connect failed", url=nats_url, error=str(exc))

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        app.state.nats = nats
        task = asyncio.create_task(_connect_nats(nats))
        try:
            async with mcp_app.lifespan(app):
                yield
        finally:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
            await nats.close()

    app = FastAPI(title=title, lifespan=lifespan)

    @app.get("/api/ping")
    def ping() -> dict[str, str]:
        return {"timestamp": datetime.now(timezone.utc).isoformat()}

    app.mount("/", mcp_app)
    return app
