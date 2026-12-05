import os

import uvicorn
from fastapi import FastAPI
from fastmcp import FastMCP

mcp = FastMCP("rag")
mcp_app = mcp.http_app(path="/mcp")

app = FastAPI(title="rag", lifespan=mcp_app.lifespan)
app.mount("/", mcp_app)


def main() -> None:
    uvicorn.run(
        app,
        host=os.getenv("RAG_HOST", "localhost"),
        port=int(os.getenv("RAG_PORT", "8083")),
    )
