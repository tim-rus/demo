create `admin` standalone service  

lives at `./admin`  

stack:
- nextjs (ts)
- zustand
- shadcn (vega template)

task: dev:admin  

docker: `./infra/docker/admin.Dockerfile`

compose:
- service name: `admin`
- network: `admin`, connects to everything

env vars:
- `ADMIN_HOST` / `ADMIN_PORT` - host and port to run

next.config.ts: `output: "standalone"`

proto server (`./contracts/proto/admin/v1`) w/ `PingService` w/ `Ping(msg:string) error`-alike method  

`HomePage` w/ `Admin` header & list of all pings feeded live (sse, fresh first)  

use browser if needed for visual tests  

update docs  

---

your scope:
- ./admin
- ./docs
- ./infra/docker
- ./infra/compose.*
- ./contracts/proto/admin/v1
- ./taskfile.yaml
- ./.env.example

remember: commit small, commit often.
