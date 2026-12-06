import { useRef, useState } from "react";
import { Button } from "./ui/button";
import { queueClient } from "../lib/api";

type QueueMessage = { serviceName: string; time: string };

export function QueueMessagesCard() {
  const [messages, setMessages] = useState<QueueMessage[]>([]);
  const [error, setError] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  function start() {
    const abort = new AbortController();
    abortRef.current = abort;
    setStreaming(true);
    setError("");

    (async () => {
      const stream = queueClient.sub({}, { signal: abort.signal });
      for await (const res of stream) {
        const seconds = res.timestamp?.seconds;
        const ms = typeof seconds === "number" ? seconds * 1000 : Date.now();
        setMessages((prev) => {
          const next = [{ serviceName: res.serviceName, time: new Date(ms).toLocaleTimeString() }, ...prev];
          return next.length > 100 ? next.slice(0, 100) : next;
        });
        setError("");
      }
    })().catch((err) => {
      if (abort.signal.aborted) return;
      setError(typeof err === "object" && err instanceof Error ? err.message : String(err));
      setStreaming(false);
    });
  }

  function stop() {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }

  return (
    <div>
      <h2>Queue messages</h2>
      <Button onClick={streaming ? stop : start}>{streaming ? "Stop" : "Start"}</Button>
      {error}
      <ul>
        {messages.map((m, i) => (
          <li key={`${m.time}-${i}`}>
            {m.time} — {m.serviceName}
          </li>
        ))}
      </ul>
    </div>
  );
}
