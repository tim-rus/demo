import { PingFeed } from "@/components/ping-feed"

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Admin
        </h1>
        <p className="text-sm text-muted-foreground">
          Live pings from the admin PingService.
        </p>
      </header>
      <PingFeed />
    </main>
  )
}
