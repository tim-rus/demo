# Connect-ES + Next.js App Router + SSE + shadcn (research)

Date: 2026-12-08 (env: Node v26.13.1, npm 11.20.0, buf 1.73.0)

Scope: current/official way to build a Next.js (TS, App Router) standalone service at `./admin` implementing Buf Connect RPC `admin.v1.PingService/Ping` and an SSE endpoint streaming pings. Proto at `./contracts/proto/admin/v1`.

Sources (official):
- Connect Node getting started / services / server plugins: https://connectrpc.com/docs/node/getting-started , https://connectrpc.com/docs/node/implementing-services , https://connectrpc.com/docs/node/server-plugins
- Connect Web getting started / generating code / clients: https://connectrpc.com/docs/web/getting-started , https://connectrpc.com/docs/web/generating-code , https://connectrpc.com/docs/web/using-clients
- Connect-ES repo (v2, current): https://github.com/connectrpc/connect-es (README shows `@connectrpc/connect@latest` family; packages/connect/protocol exports `createFetchHandler`/universal fetch helpers)
- connect-next (Pages Router adapter, official but pages-only): https://github.com/connectrpc/connect-es/tree/main/packages/connect-next
- Next.js App Router route handlers: https://nextjs.org/docs/app/api-reference/file-conventions/route
- Next.js self-hosting / standalone: https://nextjs.org/docs/app/guides/self-hosting (and deployment docs; `output: "standalone"` is the standard Next config for standalone)
- shadcn CLI (local `npx shadcn@4.24.1 --help` verified; docs): https://ui.shadcn.com/docs/cli , https://ui.shadcn.com/docs/installation/next
- protobuf-es / protoc-gen-es (v2): https://github.com/bufbuild/protobuf-es , https://buf.build/docs/bsr/generated-sdks/npm (context)

---

## 1) Current official Connect-ES packages

### Versions (npm, checked 2026-12-08)
- `@connectrpc/connect` = **2.3.0**
- `@connectrpc/connect-web` = **2.3.0**
- `@connectrpc/connect-node` = **2.3.0**
- `@connectrpc/connect-next` = **2.3.0** (exists, but Pages Router adapter; see below)
- `@connectrpc/connect-fastify` / `@connectrpc/connect-express` = 2.3.x line
- `@bufbuild/protobuf` = **2.17.0** (runtime, peer/dep for generated code)
- `@bufbuild/protoc-gen-es` = **2.17.0**
- `@bufbuild/buf` = **1.76.0** (npm wrapper; local buf binary is 1.73.0)
- `@connectrpc/protoc-gen-connect-es` = **1.7.0** (legacy v1 line; NOT for Connect-ES v2 codegen pattern)

### (a) Server-side handling in Next.js App Router (`app/**/route.ts`)
**There is no official `@connectrpc/connect-next` App Router adapter.** `@connectrpc/connect-next` provides `nextJsApiRouter()` for Next.js **Pages Router** catch-all API routes (`pages/api/[[...connect]].ts`) and exports `{handler, config}`; its README explicitly notes "Your Connect API routes need to be placed in `pages/`, but you can use the `app/` directory for the App Router at the same time" and requires `bodyParser: false` (https://github.com/connectrpc/connect-es/tree/main/packages/connect-next). The server-plugins doc also lists Next.js as Pages-router (`pages/api/[[...connect]].ts`) and states "Next.js does not support the `http2` module" / gRPC+bidi unsupported (https://connectrpc.com/docs/node/server-plugins#nextjs).

**For App Router route handlers, use the core router + universal fetch bridge (official low-level API) directly.** This works because App Router route handlers are Web Fetch handlers (`Request` -> `Response`) (https://nextjs.org/docs/app/api-reference/file-conventions/route).

Core packages needed:
- `@connectrpc/connect` (router, protocol core). Exports `createConnectRouter` (https://connectrpc.com/docs/node/implementing-services; also in package source).
- `@bufbuild/protobuf` (runtime for generated descriptors/messages).
- (optional but recommended) `@connectrpc/validate` for Protovalidate interceptor.

Key official primitives (from `@connectrpc/connect/protocol`, exported by package):
- `universalServerRequestFromFetch(req: Request, options)` -> `UniversalServerRequest`
- `universalServerResponseToFetch(res: UniversalServerResponse)` -> `Response`
- `createFetchHandler(uHandler, options?)` -> `(req: Request) => Promise<Response>` (convenience)
- `uResponseNotFound` etc.
(see https://github.com/connectrpc/connect-es/blob/main/packages/connect/src/protocol/universal-fetch.ts and protocol index)

**How it fits:** `createConnectRouter()` registers services and produces `router.handlers` (UniversalHandlers, each has `requestPath` and is callable as a universal handler). In an App Router catch-all route, match `req.url` pathname to a handler `requestPath`, convert fetch<->universal, return Response. No Node adapter / no `@connectrpc/connect-node` needed for Connect/gRPC-web over HTTP/1.1 in route handlers. (Node http2 gRPC is irrelevant on Next.)

**Conclusion:** `@connectrpc/connect` DOES support a fetch/Web-standard handler path usable in Next.js route handlers via `@connectrpc/connect/protocol` universal-fetch helpers (`universalServerRequestFromFetch`/`universalServerResponseToFetch` or `createFetchHandler`) + `createConnectRouter()`. No Node adapter required. `@connectrpc/connect-next` is only the Pages Router convenience adapter.

### (b) Browser client
- `@connectrpc/connect` + `@connectrpc/connect-web` (transport). 
- Use `createConnectTransport` from `@connectrpc/connect-web` and `createClient` from `@connectrpc/connect` (https://connectrpc.com/docs/web/getting-started, https://connectrpc.com/docs/web/using-clients).

```ts
import { createClient } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { PingService } from "@/gen/admin/v1/admin_pb";

const transport = createConnectTransport({ baseUrl: "http://localhost:3000/api" }); // same origin => "/api"
export const pingClient = createClient(PingService, transport);
const res = await pingClient.ping({ msg: "hi" });
```

Notes: connect-web uses fetch; works in browsers. For gRPC-web use `createGrpcWebTransport`. Streaming: browser supports server-streaming (response streaming) but NOT client-streaming/bidi request bodies broadly; unary is fine (https://connectrpc.com/docs/web/getting-started).

---

## 2) Exact `buf.gen.yaml` (TypeScript messages + Connect service descriptors)

**Important (v2): `protoc-gen-connect-es` is NOT used for Connect-ES v2.** In Connect-ES v2 / protobuf-es v2, service descriptors are generated into the same `*_pb.ts` output by `protoc-gen-es` (it emits `...Service` `GenService` descriptors). No separate connect plugin, no `*_connect.ts`. This is shown by the official generating-code doc (generated `eliza_pb.ts` exports `export const ElizaService: GenService<{...}> = serviceDesc(...)`) and by the fact connect-es v2 packages are 2.x while `@connectrpc/protoc-gen-connect-es` remains 1.7.0 (v1-era). (https://connectrpc.com/docs/web/generating-code, https://connectrpc.com/docs/node/getting-started)

### Recommended `buf.gen.yaml` (local plugins, v2) — place at repo root (or `./admin`/contracts as you prefer)

```yaml
version: v2
clean: true
inputs:
  - directory: contracts/proto        # contains admin/v1/admin.proto
plugins:
  - local: protoc-gen-es
    out: admin/src/gen                 # or admin/gen; match tsconfig paths
    include_imports: true
    opt:
      - target=ts                      # or target=js+dts
      # - import_extension=.js         # add only if your runtime/tsconfig requires .js extensions
```

Notes:
- `protoc-gen-es` is from `@bufbuild/protoc-gen-es` (install as devDep). `connectrpc.com/docs/node/getting-started` shows `npm install @bufbuild/buf @bufbuild/protobuf @bufbuild/protoc-gen-es @connectrpc/connect` and a `buf.gen.yaml` with `local: protoc-gen-es`, `out: gen`, `include_imports: true`, `opt: target=ts`.
- `include_imports: true` useful when depending on imports (e.g. google/protobuf, protovalidate). Not strictly required for this tiny proto but harmless.
- For Next.js bundler/TS (`moduleResolution: bundler`), `import_extension` is usually NOT needed; for NodeNext ESM it may be. Default to omitting unless you hit resolution issues.
- Run: `npx buf generate` (or `npx buf dep update` first if you add deps like protovalidate). Generated file will be like `admin/src/gen/admin/v1/admin_pb.ts` exporting `PingService`, `PingRequestSchema`, etc.
- `@connectrpc/connect` runtime reads the generated `GenService` descriptors; no connect-es codegen plugin.

### If someone is on v1 (legacy, NOT recommended here)
v1 used `protoc-gen-connect-es` to emit `*_connect.ts`. Since we are on Connect-ES 2.3.0 / protobuf-es 2.17.0, do **not** use this.

---

## 3) Next.js App Router route handler for Connect (unary + server streaming)

Because `@connectrpc/connect-next` is Pages-only, implement a small fetch adapter over the router. This uses official `@connectrpc/connect` + `@connectrpc/connect/protocol` primitives.

### Proto (given)
`contracts/proto/admin/v1/admin.proto`
```proto
syntax = "proto3";
package admin.v1;

message PingRequest { string msg = 1; }
message PingResponse { string msg = 1; int64 unix_ms = 2; }

service PingService {
  rpc Ping(PingRequest) returns (PingResponse);
}
```

### Service implementation (`admin/src/server/connect.ts`)
```ts
import type { ConnectRouter } from "@connectrpc/connect";
import { PingService } from "@/gen/admin/v1/admin_pb";
import { pingStore } from "@/server/ping-store";

export default function routes(router: ConnectRouter) {
  router.service(PingService, {
    async ping(req) {
      const record = { msg: req.msg, unixMs: Date.now() };
      pingStore.add(record); // in-memory store (shared with SSE)
      return { msg: `pong: ${record.msg}`, unixMs: BigInt(record.unixMs) };
    },
  });
}
```

### App Router catch-all route (`admin/src/app/api/[[...connect]]/route.ts`)
```ts
import { createConnectRouter } from "@connectrpc/connect";
import {
  universalServerRequestFromFetch,
  universalServerResponseToFetch,
} from "@connectrpc/connect/protocol";
import routes from "@/server/connect";

// Build router once per module (module singleton).
const router = createConnectRouter();
routes(router);

// Map path -> universal handler. (Same pattern as connect-node adapter.)
const paths = new Map(router.handlers.map((h) => [h.requestPath, h]));

async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  // Connect RPC path is /<package>.<Service>/<Method> (no /api prefix unless you mount under /api)
  // This route is mounted at /api/[[...connect]] so the full path includes /api.
  // Match by exact requestPath suffix/prefix as mounted.
  const h = paths.get(url.pathname) ?? paths.get(url.pathname.replace(/^\/api/, ""));
  if (!h) return new Response("Not found", { status: 404 });

  const uReq = universalServerRequestFromFetch(req, {
    httpVersion: "2.0", // hint; App Router Request is web Request
  });
  const uRes = await h(uReq);
  return universalServerResponseToFetch(uRes);
}

export const GET = handler;
export const POST = handler;
export const OPTIONS = handler; // CORS/preflight if needed; or let connect handle
```

Caveats / precision:
- The path-matching detail depends on where you mount the route. The simplest/robust way is mount catch-all at `app/api/[[...connect]]/route.ts` and build the map keyed by the *actual* URL path you expect. Alternatively compute key as `url.pathname` and register/connect clients with `baseUrl` including `/api` so request path becomes `/api/admin.v1.PingService/Ping` — but note Connect handler `requestPath` is `/admin.v1.PingService/Ping` by default. So either (1) mount at `app/[[...connect]]/route.ts` at root, OR (2) keep `/api` mount and strip `/api` prefix before lookup (as above), OR (3) set `baseUrl` client-side to include origin+`/api` AND lookup by stripping prefix. Be explicit in code.
- For a **single service** you can skip routing map and just check the one path.
- `universalServerRequestFromFetch` / `universalServerResponseToFetch` are exported from `@connectrpc/connect/protocol` (verified in connect-es source). They are public-but-low-level; stable in v2 but not the top-level "pretty" API.
- Next.js route handlers support streaming Response bodies; Connect server-streaming works over HTTP/1.1/2 when returning a streaming body. Browser clients support server streaming; bidi/client-streaming from browsers is limited.
- Export `export const dynamic = "force-dynamic";` (or `revalidate = 0`) to avoid static optimization for RPC endpoints.
- If you need gRPC-web too, it works over HTTP/1.1; gRPC (HTTP/2 trailers) is not supported by Next runtime. Connect protocol + gRPC-web are fine (per server-plugins note).

### Minimal single-method variant (even smaller)
```ts
// app/api/admin.v1.PingService/Ping/route.ts  (exact path segments)
import { createConnectRouter } from "@connectrpc/connect";
import { universalServerRequestFromFetch, universalServerResponseToFetch } from "@connectrpc/connect/protocol";
import routes from "@/server/connect";
const router = createConnectRouter(); routes(router);
const h = router.handlers.find(x => x.requestPath === "/admin.v1.PingService/Ping")!;
const handle = async (req: Request) => universalServerResponseToFetch(await h(universalServerRequestFromFetch(req, {})));
export const POST = handle; export const GET = handle; export const dynamic = "force-dynamic";
```
(This is very explicit; good for 1 RPC.)

### Server-streaming (optional) example
```ts
router.service(PingService, {
  async *pingStream(req) {            // server-streaming method in proto
    for (let i = 0; i < 3; i++) {
      yield { msg: `pong ${i}: ${req.msg}`, unixMs: BigInt(Date.now()) };
      await new Promise(r => setTimeout(r, 500));
    }
  },
});
```
Works through the same fetch bridge; handler returns a streaming Response body.

---

## 4) SSE in a Next.js route handler + shared in-memory store

### SSE route (`admin/src/app/api/pings/stream/route.ts`)
```ts
import { pingStore } from "@/server/ping-store";

export const dynamic = "force-dynamic"; // no caching
// export const runtime = "nodejs"; // default; node runtime is fine

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let unsubscribe: (() => void) | undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // replay/latest or hello
      send("ready", { ok: true });

      // subscribe to new pings
      unsubscribe = pingStore.subscribe((record) => send("ping", record));

      // heartbeat / keepalive (prevents idle timeouts/proxies buffering; comment text is also valid)
      heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(`: keepalive ${Date.now()}\n\n`)); }
        catch { /* closed */ }
      }, 15_000);
    },
    cancel() {
      // client disconnected / stream cancelled
      clearInterval(heartbeat);
      unsubscribe?.();
    },
  });

  // cleanup on abort (client disconnect / server abort)
  req.signal.addEventListener("abort", () => {
    clearInterval(heartbeat);
    unsubscribe?.();
    try { /* stream will cancel */ } catch {}
  }, { once: true });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      // "X-Accel-Buffering": "no", // useful behind nginx
    },
  });
}
```

Key points (Next.js official route-handler streaming model: https://nextjs.org/docs/app/api-reference/file-conventions/route#streaming):
- Return a `Response` with a `ReadableStream` body and `text/event-stream`.
- `export const dynamic = "force-dynamic"` prevents static caching.
- Heartbeat: send an SSE comment line (`: keepalive ...\n\n`) or an event every ~15-30s to keep connections alive through proxies/load balancers.
- Cleanup: use `cancel()` on the stream AND/OR `req.signal.addEventListener('abort', ...)`. Clear interval + unsubscribe. (AbortSignal is the web-standard signal; Next passes it on the Request.)
- For self-hosted/nginx, disable buffering (`X-Accel-Buffering: no`) and ensure proxy supports streaming (Next self-hosting docs mention streaming/buffering).
- SSE is one-way server->client; use POST/Connect RPC for client->server pings.

### Shared in-memory ping store (module singleton + globalThis)

`admin/src/server/ping-store.ts`
```ts
export type PingRecord = { msg: string; unixMs: number };

type Listener = (r: PingRecord) => void;

class PingStore {
  private listeners = new Set<Listener>();
  readonly items: PingRecord[] = []; // optional history

  add(r: PingRecord) {
    this.items.push(r);
    for (const l of this.listeners) l(r);
  }
  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
}

function createStore() {
  return new PingStore();
}

// globalThis singleton survives HMR/module re-evaluation in dev and guarantees
// one shared instance within a single Node.js process.
const g = globalThis as typeof globalThis & { __adminPingStore?: PingStore };
export const pingStore = g.__adminPingStore ?? (g.__adminPingStore = createStore());
```

Why this shape:
- **Dev (`next dev`)**: HMR / route-module recompilation can re-evaluate modules; a plain module-level `export const pingStore = new PingStore()` may be duplicated across module instances depending on bundling boundaries. Stashing on `globalThis` preserves the single store across HMR reloads in the same dev server process. (Common Next.js pattern; same rationale as PrismaClient singleton in dev.)
- **Production `next build && next start` / `output: "standalone"`**: runs as a long-lived Node process; module singleton is stable. `globalThis` is also fine (and harmless). Store is shared across all requests/route handlers within THAT process.
- **Limits (important):** in-memory means NOT shared across multiple processes/replicas/serverless invocations. `output: "standalone"` is single-process-per-container unless you cluster it; multiple replicas => each has its own store. For multi-instance you need external pub/sub (Redis/NATS/etc.). For this demo single-process standalone, globalThis singleton is the right choice.

---

## 5) shadcn CLI (scaffold Next.js TS app in existing empty dir, vega preset)

### Local/observed CLI (verified)
`npx -y shadcn@4.24.1 --help` (local) shows:
- version: **4.24.1** (matches `npx shadcn@latest` reported)
- command: `init|create [options] [components...]` ("initialize your project and install dependencies")
- options: `-t, --template <template>` (next, start, vite, react-router, laravel, astro); `-b, --base <base>` (base, radix, aria, ui-sdk); `-p, --preset [name]`; `-n, --name <name>`; `-y, --yes` (default: true); `-d, --defaults` (defaults to `--template=next --preset=base-nova`); `-c, --cwd <cwd>`; `-f/--force`; `--monorepo/--no-monorepo`; `-s/--silent`.
- `create` is an alias of `init`.

`apply [options] [preset]` exists for applying a preset to an existing project.

### Exact non-interactive command (empty existing dir `./admin`)

Run *inside* the target dir (or pass `-c`):

```bash
# from repo root; scaffold into existing empty ./admin
npx -y shadcn@4.24.1 init --template next --preset vega --name admin --cwd ./admin --yes
```

Equivalent forms:
```bash
cd admin && npx -y shadcn@4.24.1 init -t next -p vega -n admin -y
# or use create alias
npx -y shadcn@4.24.1 create --template next --preset vega --name admin --cwd ./admin --yes
```

Notes / caveats:
- `--yes` defaults to true in 4.24.1 help, but pass it explicitly to be non-interactive/explicit. Also `-s` for silent.
- `--defaults` would pick `base-nova` (NOT vega) — do not use it when you want vega.
- `--preset vega` = named preset. (Presets are the shadcn design-system presets; vega is one of the named presets. `-p` accepts a preset name/code; the CLI can also resolve codes via `shadcn preset ...` commands.) If a specific "vega" named preset is not recognized in your CLI version, confirm with `npx shadcn@latest preset --help` / docs; but the flag/shape above is correct per current CLI.
- **base radix vs base?** Current CLI exposes `--base <base>` with choices `base, radix, aria, ui-sdk`. "radix" = Radix UI primitives base; "base" = Base UI (MUI Base) primitives base. The preset may encode this; if you need to force it, pass `--base radix` or `--base base`. For a "vega" visual preset, prefer letting the preset decide unless you have a requirement; if asked explicitly, `--base radix` is the traditional shadcn/ui (Radix) base.
- Scaffolding into an existing empty dir: `--cwd ./admin --name admin` works; `init/create` will create the Next.js project files there. Ensure dir exists and is empty to avoid conflicts; `--force` overwrites config if needed.
- Because this creates a Next app, it will run package-manager install (npm by default in that env) — may take a moment; non-interactive.
- Alternatively create-next-app then `shadcn init`: `npx create-next-app@latest admin --ts --app --eslint --src-dir --import-alias "@/*" --use-npm --yes` then `cd admin && npx shadcn@4.24.1 init -p vega -y`. But the single `shadcn init --template next --preset vega` is the current shadcn-native path (per CLI).

### Verification commands (non-interactive)
```bash
npx shadcn@4.24.1 --version   # 4.24.1
npx shadcn@4.24.1 init --help
```

---

## Recommended package set (admin service)

```bash
# runtime
npm i @connectrpc/connect @connectrpc/connect-web @bufbuild/protobuf
# dev / codegen
npm i -D @bufbuild/buf @bufbuild/protoc-gen-es typescript
# (optional) validation
npm i @connectrpc/validate
```

No `@connectrpc/connect-next` needed for App Router. No `@connectrpc/protoc-gen-connect-es` (v1) needed.

## Suggested layout
```
admin/                      # Next.js app (standalone)
  src/app/api/[[...connect]]/route.ts   # Connect RPC (unary/stream)
  src/app/api/pings/stream/route.ts     # SSE
  src/server/connect.ts                 # service impl registration
  src/server/ping-store.ts              # globalThis singleton store
  src/gen/admin/v1/admin_pb.ts          # generated
contracts/proto/admin/v1/admin.proto
buf.gen.yaml
```

## Uncertainties / flags
- `@connectrpc/connect/protocol` universal-fetch helpers are exported and used by connect internals, but are lower-level than the Node adapters; they are the correct Web-Request/Response bridge (and the only clean way for Next App Router without a Pages adapter). API is stable in v2 but keep an eye on minor releases.
- `@connectrpc/connect-next` App Router support: none as of 2.3.0 README/docs (Pages Router only). If/when added, prefer official adapter.
- Path prefix when mounting Connect under `/api` catch-all: must align `baseUrl` (`/api`) and handler lookup (strip prefix) because handler `requestPath` is `/package.Service/Method`. The explicit single-path route avoids this.
- gRPC (binary HTTP/2 trailers) not supported on Next runtime; Connect protocol and gRPC-web are.
- SSE heartbeats/abort: `cancel()` fires on client disconnect; also listen to `req.signal.abort` for robustness.
- In-memory store is per-process only; not suitable for multi-replica. Fine for standalone single process.
- shadcn "vega" preset name: confirmed as a valid preset concept in current shadcn system; exact name accepted by `-p vega` per CLI contract (flag takes name). If CLI rejects, list presets / use preset code via `shadcn preset` commands. `--base` choices are `base|radix|aria|ui-sdk` (verified from 4.24.1 help).
- I could not load ui.shadcn.com HTML pages fully due TLS/network restrictions in this environment, but verified CLI behavior locally (`shadcn@4.24.1`) and used official docs URLs.
