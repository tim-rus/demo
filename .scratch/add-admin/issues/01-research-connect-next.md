# Research ConnectRPC in Next.js

Type: research
Status: resolved
Blocked by:

## Question

How do we implement a Buf Connect `admin.v1.PingService` unary RPC, an SSE endpoint, and a shared in-process ping publisher inside a Next.js App Router project that builds with `output: "standalone"`? Which current `@bufbuild` / `@connectrpc` packages and `buf.gen.yaml` plugins are correct? Which non-interactive shadcn command scaffolds a Next.js TypeScript app with the `vega` preset?

## Answer

Findings are captured in [research/connect-next.md](../research/connect-next.md).

- Server: no official App Router adapter. Use `createConnectRouter()` from `@connectrpc/connect` plus the universal fetch bridge (`universalServerRequestFromFetch` / `universalServerResponseToFetch`) from `@connectrpc/connect/protocol` in a route handler. `@connectrpc/connect-next` is Pages Router only.
- Codegen: Connect-ES v2 generates service descriptors from `@bufbuild/protoc-gen-es` alone. `@connectrpc/protoc-gen-connect-es` is v1-era and is not used.
- Packages: `@connectrpc/connect@2.3.0`, `@bufbuild/protobuf@2.17.0`, `@bufbuild/protoc-gen-es@2.17.0`.
- SSE: route handler returns a `ReadableStream` as `text/event-stream`, `dynamic = "force-dynamic"`, heartbeat comment every ~15s, unsubscribe on abort/cancel. Share the in-process publisher through a `globalThis` singleton so dev HMR keeps one instance.
- Scaffold: `npx shadcn@4.23.0 init --template next --preset vega --name admin` (4.24.1 timed out; 4.23.0 succeeded).

## Comments

- Claimed before work, per wayfinder.
