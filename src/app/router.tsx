import { createRootRoute, createRoute, createRouter, lazyRouteComponent } from '@tanstack/react-router'
import { AppShell } from '../components/layout/app-shell'

export type RoomSearch = {
  folder?: string
  q?: string
  view?: 'list' | 'grid'
}

const rootRoute = createRootRoute({
  component: AppShell,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: lazyRouteComponent(() => import('../pages/home-page'), 'HomePage'),
})

const roomRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/rooms/$roomId',
  validateSearch: (search: Record<string, unknown>): RoomSearch => ({
    folder: typeof search.folder === 'string' ? search.folder : undefined,
    q: typeof search.q === 'string' ? search.q : undefined,
    view: search.view === 'grid' || search.view === 'list' ? search.view : undefined,
  }),
  component: lazyRouteComponent(() => import('../pages/room-page'), 'RoomPage'),
})

const routeTree = rootRoute.addChildren([indexRoute, roomRoute])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
