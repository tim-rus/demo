import { Button } from "../components/ui/button";
import { useCounterStore } from "../stores/counter";

export default function HomePage() {
  const count = useCounterStore((state) => state.count);
  const inc = useCounterStore((state) => state.increment);
  const dec = useCounterStore((state) => state.decrement);

  return (
    <div>
      The Home Page

      <div>
        <Button onClick={dec}>-</Button>
        {count}
        <Button onClick={inc}>+</Button>
      </div>

    </div>
  );
}
