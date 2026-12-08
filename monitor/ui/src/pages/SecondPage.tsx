import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function SecondPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello world</CardTitle>
        <CardDescription>Second page</CardDescription>
      </CardHeader>
      <CardContent>
        <p>Hello, world, from the second page!</p>
      </CardContent>
    </Card>
  )
}
