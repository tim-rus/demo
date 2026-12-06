import asyncio
import logging
import os

import structlog
import uvicorn

from .api import create_app
from .mcp import create_mcp
from .nats import connect_nats, create_nats


def create_logger():
    structlog.configure(
        processors=[structlog.processors.JSONRenderer()],
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )
    return structlog.get_logger()


def main() -> None:
    asyncio.run(_run())


async def _run() -> None:
    log = create_logger()
    host = os.getenv("HELPDESK_HOST", "localhost")
    port = int(os.getenv("HELPDESK_PORT", "8085"))
    log.info("starting helpdesk", host=host, port=port)
    nats = create_nats(log)
    await connect_nats(nats, log)
    mcp = create_mcp("helpdesk", log)
    app = create_app("helpdesk", log, mcp, nats)
    server = uvicorn.Server(uvicorn.Config(app, host=host, port=port))
    await server.serve()


if __name__ == "__main__":
    main()
