import { useQueries } from '@tanstack/react-query'
import { petListQuery } from './petQueries'
import type { SpeciesFilter } from './catalog'
import type { Pet, Species } from './types'

export interface PetsResult {
  pets: Pet[]
  isPending: boolean
  isFetching: boolean
  isError: boolean
  error: Error | null
  /** Повторює лише ті запити, що впали. */
  retry: () => void
}

const ALL_SPECIES: Species[] = ['dog', 'cat']

/**
 * Список тварин одного або обох видів. Для 'all' паралельно виконуються два запити
 * (useQueries), а результат об'єднується; кожен вид кешується окремо.
 */
export function usePets(species: SpeciesFilter = 'all'): PetsResult {
  const speciesList = species === 'all' ? ALL_SPECIES : [species]

  return useQueries({
    queries: speciesList.map((item) => petListQuery(item)),
    combine: (results) => {
      const failed = results.filter((result) => result.isError)
      return {
        pets: results.flatMap((result) => result.data ?? []),
        isPending: results.some((result) => result.isPending && !result.isError),
        isFetching: results.some((result) => result.isFetching),
        isError: failed.length > 0,
        error: failed[0]?.error ?? null,
        retry: () => {
          for (const result of failed) void result.refetch()
        },
      }
    },
  })
}
