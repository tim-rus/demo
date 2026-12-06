import { useState } from "react";
import { Button } from "../components/ui/button";
import { useCounterStore } from "../stores/counter";
import { greetClient } from "../lib/api";
import { errAsync } from "../lib/errors";
import { RagPingButton } from "../components/RagPingButton";
import { HelpdeskPingButton } from "../components/HelpdeskPingButton";
import { QueueMessagesCard } from "../components/QueueMessagesCard";
import { RunnersCard } from "../components/RunnersCard";

export default function HomePage() {
  const count = useCounterStore((state) => state.count);
  const inc = useCounterStore((state) => state.increment);
  const dec = useCounterStore((state) => state.decrement);

  const [greeting, setGreeting] = useState("");
  const [error, setError] = useState("");

  async function callApi() {
    const [res, err] = await errAsync(greetClient.greet({ name: "ui" }));
    if (err) {
      setError(err.message);
      return;
    }
    setError("");
    setGreeting(res.greeting);
  }

  return (
    <div>
      The Home Page

      <div>
        <Button onClick={dec}>-</Button>
        {count}
        <Button onClick={inc}>+</Button>
      </div>

      <div>
        <Button onClick={callApi}>Greet API</Button>
        {greeting}
        {error}
      </div>

      <RagPingButton />

      <HelpdeskPingButton />

      <RunnersCard />

      <QueueMessagesCard />
    </div>
  );
}
