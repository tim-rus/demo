import { useState } from "react";
import { Button } from "./ui/button";
import { helpdeskClient } from "../lib/api";
import { errAsync } from "../lib/errors";

export function HelpdeskPingButton() {
  const [timestamp, setTimestamp] = useState("");
  const [error, setError] = useState("");

  async function ping() {
    const [res, err] = await errAsync(helpdeskClient.ping({}));
    if (err) {
      setError(err.message);
      return;
    }
    setError("");
    setTimestamp(res.timestamp);
  }

  return (
    <div>
      <Button onClick={ping}>Ping Helpdesk</Button>
      {timestamp}
      {error}
    </div>
  );
}
