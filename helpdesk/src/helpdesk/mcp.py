from fastapi import FastAPI
from fastmcp import FastMCP


def create_mcp(name: str, log) -> tuple[FastMCP, FastAPI]:
    log.info("mcp created", name=name)
    mcp = FastMCP(name)
    return mcp, mcp.http_app(path="/mcp")
