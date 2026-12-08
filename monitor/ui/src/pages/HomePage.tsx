import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCounterStore } from '@/stores/counter-store'

export function HomePage() {
  const count = useCounterStore((state) => state.count)
  const increment = useCounterStore((state) => state.increment)
  const decrement = useCounterStore((state) => state.decrement)
  const reset = useCounterStore((state) => state.reset)

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Hello world</CardTitle>
          <CardDescription>Home page</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Hello, world!</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Counter</CardTitle>
          <CardDescription>Shared state via zustand</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Button variant="outline" onClick={decrement}>
            -
          </Button>
          <span className="min-w-12 text-center text-2xl font-semibold tabular-nums">{count}</span>
          <Button variant="outline" onClick={increment}>
            +
          </Button>
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
