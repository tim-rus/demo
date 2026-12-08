init react project in ./monitor/ui  

use cli tools to init project  

stack:
- react (ts)
- router (client-side)
- zustand
- tailwindcss
- shadcn (vega preset)

use cli for shadcn init and add components  

use ipv4 first setting when using shadcn

create BaseLayout.tsx in ./monitor/ui/src/layouts w/ header and nav  

create counter store  

create HomePage.tsx and SeconPage.tsx in ./monitor/ui/src/pages w/ hello world content (card w/ header and text); on HomePage add counter panel using counter store  

create router w/ home and second routes wraped in base layout

create task dev:monitor:ui (dev:admin-alike)  

in prod service runs on top of lighttpd  

create monitor.ui.Docker in ./infra/docker:
- use existing lighttpd image

create prod compose service named `ui`, connect to `monitor` network

env vars:
- MONITR_UI_HOST / MONITOR_UI_PORT
- VITE_MONITOR_UI_API_BASE_URL (will be used later; just import for now)
