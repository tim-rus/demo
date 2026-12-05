import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { dispatcherClient } from "../lib/api";
import { errAsync } from "../lib/errors";

type Runner = { id: string; state: string };

export function RunnersCard() {
  const [runners, setRunners] = useState<Runner[]>([]);
  const [error, setError] = useState("");
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    const abort = new AbortController();

    async function monitor() {
      const stream = dispatcherClient.monitor({}, { signal: abort.signal });
      for await (const res of stream) {
        setRunners(res.runners.map((r) => ({ id: r.id, state: r.state })));
        setError("");
      }
    }

    monitor().catch((err: unknown) => {
      if (abort.signal.aborted) return;
      setError(err instanceof Error ? err.message : String(err));
    });

    return () => abort.abort();
  }, []);

  async function spin() {
    setSpinning(true);
    const [, err] = await errAsync(dispatcherClient.spin({}));
    setSpinning(false);
    if (err) {
      setError(err.message);
    }
  }

  async function kill(id: string) {
    const [, err] = await errAsync(dispatcherClient.kill({ id }));
    if (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Runners</h2>
      <Button onClick={spin} disabled={spinning}>
        {spinning ? "Spinning..." : "Spin"}
      </Button>
      {error}
      <ul>
        {runners.map((runner) => (
          <li key={runner.id}>
            <span title={runner.id}>{runner.id.slice(0, 12)}</span> — {runner.state}
            <Button onClick={() => kill(runner.id)}>Kill</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
