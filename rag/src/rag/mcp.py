from fastmcp import FastMCP


def create_mcp(name: str, log) -> FastMCP:
    log.info("mcp created", name=name)
    return FastMCP(name)
