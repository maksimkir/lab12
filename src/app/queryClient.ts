import { MutationCache, QueryClient } from '@tanstack/react-query'
import { isRetryableError } from '../shared/api/errors'

/**
 * Єдиний QueryClient застосунку — кеш server state.
 *  - staleTime 5 хв: дані не перезапитуються на кожен рендер/перехід;
 *  - retry: автоматично повторюємо лише "тимчасові" помилки (мережа, 5xx, 429), не 404;
 *  - mutations не повторюються автоматично, щоб не створити дублікат заявки.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: (failureCount, error) => isRetryableError(error) && failureCount < 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
  mutationCache: new MutationCache({
    onError: (error) => {
      if (import.meta.env.DEV) console.warn('[mutation error]', error)
    },
  }),
})
