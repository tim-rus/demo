export type Ping = {
  id: string
  msg: string
  at: string
}

type Listener = (ping: Ping) => void

export class PingHub {
  private listeners = new Set<Listener>()

  get subscriberCount() {
    return this.listeners.size
  }

  publish(ping: Ping) {
    for (const listener of this.listeners) {
      listener(ping)
    }
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }
}

const globalForPings = globalThis as typeof globalThis & {
  __adminPingHub?: PingHub
}

// shortcut: one process only, add external pub/sub before running replicas
export const pingHub = (globalForPings.__adminPingHub ??= new PingHub())
