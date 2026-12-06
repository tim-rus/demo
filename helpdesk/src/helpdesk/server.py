import logging
import os

import structlog
import uvicorn

from .api import create_app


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
    host = os.getenv("HELPDESK_HOST", "localhost")
    port = int(os.getenv("HELPDESK_PORT", "8085"))
    log.info("starting helpdesk", host=host, port=port)
    app = create_app("helpdesk", log)
    uvicorn.run(app, host=host, port=port)


if __name__ == "__main__":
    main()
