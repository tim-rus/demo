---
title: Monitor UI
description: React client-side SPA for the monitor, served by lighttpd in prod.
---

# Monitor UI

Client-side React app at `./monitor/ui`, built with Vite.

## Stack

- React 19 + TypeScript, Vite 8.
- React Router (client-side, `createBrowserRouter`).
- zustand for client state (`src/stores/counter-store.ts`).
- Tailwind CSS v4 + shadcn/ui `vega` preset (base). Components in `src/components/ui`, added via the shadcn CLI.

## Layout

```text
monitor/ui/
  src/main.tsx                 entry, mounts RouterProvider
  src/router.tsx               routes wrapped in BaseLayout
  src/layouts/BaseLayout.tsx   header + nav + <Outlet />
  src/pages/HomePage.tsx       hello world card + counter panel
  src/pages/SecondPage.tsx     hello world card
  src/stores/counter-store.ts  zustand counter store
  src/config.ts                VITE_MONITOR_UI_API_BASE_URL (imported, not used yet)
infra/docker/monitor.ui.Dockerfile   prod image (build + lighttpd)
infra/configs/monitor-ui/lighttpd.conf.template
```

Routes: `/` (HomePage), `/second` (SecondPage). Unknown paths fall back to `index.html`.

## Running

```bash
task dev:monitor:ui   # vite dev server, logs to ./logs/monitor-ui.jsonl
```

Host and port come from `MONITOR_UI_HOST` / `MONITOR_UI_PORT` (defaults `127.0.0.1`, `5173` in dev).

## Prod

`ui` service in `infra/compose.yaml`, on the `monitor` network. The image builds the SPA with Node, then serves `dist/` with the `sebp/lighttpd` image. Build arg `VITE_MONITOR_UI_API_BASE_URL` is baked in at build time.

```bash
task up
```

Published on `127.0.0.1:${MONITOR_UI_PORT}`.

## shadcn

Use the CLI with the ipv4-first setting (the registry is flaky over IPv6):

```bash
cd monitor/ui && NODE_OPTIONS=--dns-result-order=ipv4first npx shadcn@latest add <component> -y
```
