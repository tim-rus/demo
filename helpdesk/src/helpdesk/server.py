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

structlog.configure(
    processors=[structlog.processors.JSONRenderer()],
    wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
    context_class=dict,
    logger_factory=structlog.PrintLoggerFactory(),
    cache_logger_on_first_use=True,
)
log = structlog.get_logger()

NATS_URL = os.getenv("NATS_URL", "nats://localhost:4222")

mcp = FastMCP("helpdesk")
mcp_app = mcp.http_app(path="/mcp")


async def _connect_nats(nc: NATS) -> None:
    try:
        await nc.connect(servers=NATS_URL, max_reconnect_attempts=-1, reconnect_time_wait=2)
        log.info("nats connected", url=NATS_URL)
    except Exception as exc:
        log.error("nats connect failed", url=NATS_URL, error=str(exc))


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


app = FastAPI(title="helpdesk", lifespan=lifespan)


@app.get("/api/ping")
def ping() -> dict[str, str]:
    return {"timestamp": datetime.now(timezone.utc).isoformat()}


app.mount("/", mcp_app)


def main() -> None:
    host = os.getenv("HELPDESK_HOST", "localhost")
    port = int(os.getenv("HELPDESK_PORT", "8085"))
    log.info("starting helpdesk", host=host, port=port)
    uvicorn.run(app, host=host, port=port)
