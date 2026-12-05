import { useState } from "react";
import { Button } from "./ui/button";
import { pingClient } from "../lib/api";
import { errAsync } from "../lib/errors";

export function RagPingButton() {
  const [timestamp, setTimestamp] = useState("");
  const [error, setError] = useState("");

  async function ping() {
    const [res, err] = await errAsync(pingClient.ping({}));
    if (err) {
      setError(err.message);
      return;
    }
    setError("");
    setTimestamp(res.timestamp);
  }

  return (
    <div>
      <Button onClick={ping}>Ping</Button>
      {timestamp}
      {error}
    </div>
  );
}
