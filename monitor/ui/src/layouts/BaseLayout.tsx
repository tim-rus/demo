import { Link, Outlet } from 'react-router'
import { Button } from '@/components/ui/button'

export function BaseLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <span className="font-semibold">Monitor UI</span>
        </div>
      </header>
      <nav className="border-b">
        <div className="mx-auto flex max-w-4xl gap-2 px-4 py-2">
          <Button variant="ghost" size="sm" render={<Link to="/" />}>
            Home
          </Button>
          <Button variant="ghost" size="sm" render={<Link to="/second" />}>
            Second
          </Button>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-4xl flex-1 p-4">
        <Outlet />
      </main>
    </div>
  )
}
