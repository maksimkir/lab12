import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { parseCatalogParams, toSearchParams, type CatalogParams } from './catalog'

/**
 * Стан фільтрів каталогу живе в URL (query params): ним можна поділитися посиланням,
 * він переживає перезавантаження, а кнопка "Назад" повертає попередні фільтри.
 */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = useMemo(() => parseCatalogParams(searchParams), [searchParams])

  const update = useCallback(
    (changes: Partial<CatalogParams>, options?: { replace?: boolean }) => {
      setSearchParams(
        (current) => {
          const next = { ...parseCatalogParams(current), ...changes }
          // будь-яка зміна фільтрів, крім самої сторінки, повертає на першу сторінку
          if (!('page' in changes)) next.page = 1
          return toSearchParams(next)
        },
        { replace: options?.replace },
      )
    },
    [setSearchParams],
  )

  const reset = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams])

  return { params, update, reset }
}
