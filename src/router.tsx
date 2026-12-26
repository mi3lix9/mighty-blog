import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Static hosts serve /en/index.html at /en/, so links and canonical addresses say the same.
    trailingSlash: 'always',
    defaultPreload: 'intent',
    defaultNotFoundComponent: NotFound,
  })
}

function NotFound() {
  return (
    <main className="lost">
      <h1>404</h1>
      <a href="/">Ali Alshaikh</a>
    </main>
  )
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
