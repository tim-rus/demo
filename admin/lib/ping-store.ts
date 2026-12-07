"use client"

import { create } from "zustand"

import type { Ping } from "@/lib/ping-hub"

type Status = "connecting" | "live" | "offline"

type PingState = {
  pings: Ping[]
  status: Status
  addPing: (ping: Ping) => void
  setStatus: (status: Status) => void
}

export const usePingStore = create<PingState>((set) => ({
  pings: [],
  status: "connecting",
  addPing: (ping) => set((state) => ({ pings: [ping, ...state.pings] })),
  setStatus: (status) => set({ status }),
}))
