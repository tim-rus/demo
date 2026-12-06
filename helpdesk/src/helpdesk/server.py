import asyncio
import contextlib
import logging
import os
from datetime import datetime, timezone
from contextlib import asynccontextmanager

import structlog
import uvicorn
from fastapi import FastAPI
from fastmcp import FastMCP
from nats.aio.client import Client as NATS


def create_logger():
    structlog.configure(
        processors=[structlog.processors.JSONRenderer()],
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )
    return structlog.get_logger()


def build_nats_url() -> str:
    host = os.getenv("NATS_HOST", "localhost")
    port = os.getenv("NATS_PORT", "4222")
    return f"nats://{host}:{port}"


def create_mcp(name: str, log) -> tuple[FastMCP, FastAPI]:
    log.info("mcp created", name=name)
    mcp = FastMCP(name)
    return mcp, mcp.http_app(path="/mcp")


def create_app(title: str, log) -> FastAPI:
    nats_url = build_nats_url()
    mcp, mcp_app = create_mcp(title, log)

    async def _connect_nats(nc: NATS) -> None:
        try:
            await nc.connect(servers=nats_url, max_reconnect_attempts=-1, reconnect_time_wait=2)
            log.info("nats connected", url=nats_url)
        except Exception as exc:
            log.error("nats connect failed", url=nats_url, error=str(exc))

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        nc = NATS()
        app.state.nats = nc
        task = asyncio.create_task(_connect_nats(nc))
        try:
            async with mcp_app.lifespan(app):
                yield
        finally:
            task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await task
            await nc.close()

    app = FastAPI(title=title, lifespan=lifespan)

    @app.get("/api/ping")
    def ping() -> dict[str, str]:
        return {"timestamp": datetime.now(timezone.utc).isoformat()}

    app.mount("/", mcp_app)
    return app


def main() -> None:
    log = create_logger()
    host = os.getenv("HELPDESK_HOST", "localhost")
    port = int(os.getenv("HELPDESK_PORT", "8085"))
    log.info("starting helpdesk", host=host, port=port)
    app = create_app("helpdesk", log)
    uvicorn.run(app, host=host, port=port)


if __name__ == "__main__":
    main()
