import logging
import os
from datetime import datetime, timezone

import structlog
import uvicorn
from fastapi import FastAPI
from fastmcp import FastMCP

structlog.configure(
    processors=[structlog.processors.JSONRenderer()],
    wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
    context_class=dict,
    logger_factory=structlog.PrintLoggerFactory(),
    cache_logger_on_first_use=True,
)
log = structlog.get_logger()

mcp = FastMCP("helpdesk")
mcp_app = mcp.http_app(path="/mcp")

app = FastAPI(title="helpdesk", lifespan=mcp_app.lifespan)


@app.get("/api/ping")
def ping() -> dict[str, str]:
    return {"timestamp": datetime.now(timezone.utc).isoformat()}


app.mount("/", mcp_app)


def main() -> None:
    host = os.getenv("HELPDESK_HOST", "localhost")
    port = int(os.getenv("HELPDESK_PORT", "8085"))
    log.info("starting helpdesk", host=host, port=port)
    uvicorn.run(app, host=host, port=port)
