import { QueryClient } from '@tanstack/react-query'

import { isApiError } from './api-error'

const MAX_READ_RETRIES = 2

/** Reads retry only network errors and 5xx, at most twice; 4xx never; writes never. */
export function shouldRetryRead(failureCount: number, error: unknown) {
  if (failureCount >= MAX_READ_RETRIES) return false
  if (!isApiError(error)) return false
  return error.isNetworkError || error.status >= 500
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetryRead },
      mutations: { retry: false },
    },
  })
}

export const queryClient = createQueryClient()
