import os
from datetime import datetime, timezone

import uvicorn
from fastapi import FastAPI
from fastmcp import FastMCP

mcp = FastMCP("helpdesk")
mcp_app = mcp.http_app(path="/mcp")

app = FastAPI(title="helpdesk", lifespan=mcp_app.lifespan)


@app.get("/api/ping")
def ping() -> dict[str, str]:
    return {"timestamp": datetime.now(timezone.utc).isoformat()}


app.mount("/", mcp_app)


def main() -> None:
    uvicorn.run(
        app,
        host=os.getenv("HELPDESK_HOST", "localhost"),
        port=int(os.getenv("HELPDESK_PORT", "8085")),
    )
