import os

from nats.aio.client import Client as NATS


def build_nats_url() -> str:
    host = os.getenv("NATS_HOST", "localhost")
    port = os.getenv("NATS_PORT", "4222")
    return f"nats://{host}:{port}"


def create_nats(log) -> NATS:
    log.info("nats created")
    return NATS()


async def connect_nats(nats: NATS, log) -> None:
    url = build_nats_url()
    try:
        await nats.connect(servers=url, max_reconnect_attempts=-1, reconnect_time_wait=2)
        log.info("nats connected", url=url)
    except Exception as exc:
        log.error("nats connect failed", url=url, error=str(exc))
