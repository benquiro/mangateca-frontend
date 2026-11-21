import { redirect, type RouteObject } from 'react-router'

import { AuthLayout } from './layouts/AuthLayout'
import { CheckoutLayout } from './layouts/CheckoutLayout'
import { StoreLayout } from './layouts/StoreLayout'
import { RootLayout } from './RootLayout'
import { AuthErrorPage, ErrorPage } from './routes/ErrorPage'
import { NotFoundPage } from './routes/NotFoundPage'
import { RequireAdmin } from './session/RequireAdmin'
import { RequireAuth } from './session/RequireAuth'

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
            ErrorBoundary: AuthErrorPage,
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
        Component: RequireAuth,
        children: [
          {
            Component: CheckoutLayout,
            children: [
              {
                ErrorBoundary: ErrorPage,
                children: [
                  {
                    path: 'checkout',
                    lazy: async () => ({
                      Component: (await import('@/features/checkout/CheckoutPage')).CheckoutPage,
                    }),
                  },
                  {
                    path: 'checkout/:orderId/payment',
                    lazy: async () => ({
                      Component: (await import('@/features/checkout/PaymentPage')).PaymentPage,
                    }),
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        Component: RequireAuth,
        children: [
          {
            Component: StoreLayout,
            children: [
              {
                lazy: async () => ({
                  Component: (await import('@/features/account/AccountLayout')).AccountLayout,
                }),
                children: [
                  {
                    ErrorBoundary: ErrorPage,
                    children: [
                      {
                        path: 'account',
                        lazy: async () => ({
                          Component: (await import('@/features/account/AccountOverviewPage'))
                            .AccountOverviewPage,
                        }),
                      },
                      {
                        path: 'account/orders',
                        lazy: async () => ({
                          Component: (await import('@/features/account/OrdersPage')).OrdersPage,
                        }),
                      },
                      {
                        path: 'account/profile',
                        lazy: async () => ({
                          Component: (await import('@/features/account/ProfilePage')).ProfilePage,
                        }),
                      },
                      {
                        path: 'account/addresses',
                        lazy: async () => ({
                          Component: (await import('@/features/account/AddressesPage'))
                            .AddressesPage,
                        }),
                      },
                      {
                        path: 'account/wishlist',
                        lazy: async () => ({
                          Component: (await import('@/features/account/WishlistPage')).WishlistPage,
                        }),
                      },
                      {
                        path: 'account/reviews',
                        lazy: async () => ({
                          Component: (await import('@/features/account/ReviewsPage')).ReviewsPage,
                        }),
                      },
                      {
                        path: 'account/orders/:orderId',
                        lazy: async () => ({
                          Component: (await import('@/features/account/OrderDetailPage'))
                            .OrderDetailPage,
                        }),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        Component: RequireAuth,
        children: [
          {
            Component: RequireAdmin,
            children: [
              {
                path: 'admin',
                ErrorBoundary: ErrorPage,
                lazy: async () => ({
                  Component: (await import('@/features/admin/shared/AdminLayout')).AdminLayout,
                }),
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await import('@/features/admin/dashboard/DashboardPage'))
                        .DashboardPage,
                    }),
                  },
                  {
                    path: 'inventory',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/inventory/InventoryPage'))
                        .InventoryPage,
                    }),
                  },
                  {
                    path: 'orders',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/orders/OrdersPage')).OrdersPage,
                    }),
                  },
                  {
                    path: 'orders/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/orders/OrderDetailPage'))
                        .OrderDetailPage,
                    }),
                  },
                  {
                    path: 'returns',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/returns/ReturnsPage')).ReturnsPage,
                    }),
                  },
                  {
                    path: 'reviews',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/reviews/ReviewsPage')).ReviewsPage,
                    }),
                  },
                  {
                    path: 'classifications',
                    lazy: async () => ({
                      Component: (
                        await import('@/features/admin/classifications/ClassificationsPage')
                      ).ClassificationsPage,
                    }),
                  },
                  {
                    path: 'series',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/series/SeriesPage')).SeriesPage,
                    }),
                  },
                  {
                    path: 'collections',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/collections/CollectionsPage'))
                        .CollectionsPage,
                    }),
                  },
                  {
                    path: 'messages',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/messages/MessagesPage'))
                        .MessagesPage,
                    }),
                  },
                  {
                    path: 'newsletter',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/newsletter/NewsletterPage'))
                        .NewsletterPage,
                    }),
                  },
                  {
                    path: 'audit-log',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/audit/AuditLogPage')).AuditLogPage,
                    }),
                  },
                  {
                    path: 'users',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/users/UsersPage')).UsersPage,
                    }),
                  },
                  {
                    path: 'users/:userId',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/users/UserDetailPage'))
                        .UserDetailPage,
                    }),
                  },
                  {
                    path: 'products',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/products/ProductsPage'))
                        .ProductsPage,
                    }),
                  },
                  {
                    path: 'products/new',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/products/NewProductPage'))
                        .NewProductPage,
                    }),
                  },
                  {
                    path: 'products/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/admin/products/ProductDetailPage'))
                        .ProductDetailPage,
                    }),
                  },
                ],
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
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/features/catalog/home/HomePage')).HomePage,
                }),
              },
              {
                path: 'cart',
                lazy: async () => ({
                  Component: (await import('@/features/cart/CartPage')).CartPage,
                }),
              },
              {
                path: 'products/:id',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/ProductPage')).ProductPage,
                }),
              },
              {
                path: 'catalog',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).CatalogPage,
                }),
              },
              {
                path: 'manga',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).MangaPage,
                }),
              },
              {
                path: 'comics',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).ComicsPage,
                }),
              },
              {
                path: 'books',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).BooksPage,
                }),
              },
              {
                path: 'search',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).SearchPage,
                }),
              },
              {
                path: 'deals',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).DealsPage,
                }),
              },
              {
                path: 'best-sellers',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).BestSellersPage,
                }),
              },
              {
                path: 'upcoming',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/pages')).UpcomingPage,
                }),
              },
              {
                path: 'collections/:slug',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/CollectionPage')).CollectionPage,
                }),
              },
              {
                path: 'series',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/series/SeriesIndexPage'))
                    .SeriesIndexPage,
                }),
              },
              {
                path: 'series/:id',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/series/SeriesPage')).SeriesPage,
                }),
              },
              {
                path: 'authors/:id',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/series/EntityPage')).AuthorPage,
                }),
              },
              {
                path: 'publishers/:id',
                lazy: async () => ({
                  Component: (await import('@/features/catalog/series/EntityPage')).PublisherPage,
                }),
              },
              { path: 'help', loader: () => redirect('/help/shipping') },
              {
                path: 'help/:topic',
                lazy: async () => ({
                  Component: (await import('@/features/support/HelpPage')).HelpPage,
                }),
              },
              {
                path: 'contact',
                lazy: async () => ({
                  Component: (await import('@/features/support/ContactPage')).ContactPage,
                }),
              },
              {
                path: 'newsletter/unsubscribe',
                lazy: async () => ({
                  Component: (await import('@/features/support/NewsletterUnsubscribePage'))
                    .NewsletterUnsubscribePage,
                }),
              },
              {
                path: 'newsletter/confirm',
                lazy: async () => ({
                  Component: (await import('@/features/support/NewsletterConfirmPage'))
                    .NewsletterConfirmPage,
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
