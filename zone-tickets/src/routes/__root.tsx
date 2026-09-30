import { Outlet, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div style={{ minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <main style={{ padding: 0 }}>
        <Outlet />
      </main>
    </div>
  )
}
