import logging
import os

import structlog
import uvicorn

from .api import create_app
from .mcp import create_mcp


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
    log = create_logger()
    host = os.getenv("RAG_HOST", "localhost")
    port = int(os.getenv("RAG_PORT", "8083"))
    log.info("starting rag", host=host, port=port)
    mcp = create_mcp("rag", log)
    app = create_app("rag", log, mcp)
    uvicorn.run(app, host=host, port=port)


if __name__ == "__main__":
    main()
