import type { RouteObject } from 'react-router'

import { StoreLayout } from './layouts/StoreLayout'
import { RootLayout } from './RootLayout'
import { ErrorPage } from './routes/ErrorPage'
import { HomePlaceholder } from './routes/HomePlaceholder'
import { NotFoundPage } from './routes/NotFoundPage'

/**
 * Route table. Each delivery adds its routes under the right layout, loading them with `lazy`.
 * An error in a store page renders `ErrorPage` inside the layout, so the header stays usable.
 */
export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        Component: StoreLayout,
        children: [
          {
            ErrorBoundary: ErrorPage,
            children: [
              { index: true, Component: HomePlaceholder },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
]
