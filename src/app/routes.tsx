import type { RouteObject } from 'react-router'

import { AuthLayout } from './layouts/AuthLayout'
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
        Component: AuthLayout,
        children: [
          {
            ErrorBoundary: ErrorPage,
            children: [
              {
                path: 'login',
                lazy: async () => ({
                  Component: (await import('@/features/auth/LoginPage')).LoginPage,
                }),
              },
              {
                path: 'register',
                lazy: async () => ({
                  Component: (await import('@/features/auth/RegisterPage')).RegisterPage,
                }),
              },
              {
                path: 'forgot-password',
                lazy: async () => ({
                  Component: (await import('@/features/auth/ForgotPasswordPage'))
                    .ForgotPasswordPage,
                }),
              },
              {
                path: 'reset-password',
                lazy: async () => ({
                  Component: (await import('@/features/auth/ResetPasswordPage')).ResetPasswordPage,
                }),
              },
            ],
          },
        ],
      },
      {
        Component: StoreLayout,
        children: [
          {
            ErrorBoundary: ErrorPage,
            children: [
              { index: true, Component: HomePlaceholder },
              {
                path: 'cart',
                lazy: async () => ({
                  Component: (await import('@/features/cart/CartPage')).CartPage,
                }),
              },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
]
