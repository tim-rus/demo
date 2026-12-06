import os

from nats.aio.client import Client as NATS


def build_nats_url() -> str:
    host = os.getenv("NATS_HOST", "localhost")
    port = os.getenv("NATS_PORT", "4222")
    return f"nats://{host}:{port}"


def create_nats(log) -> NATS:
    log.info("nats created")
    return NATS()
