import { queryOptions, type QueryClient } from '@tanstack/react-query'
import { petRepository } from '../api/petRepository'
import { parsePetId } from '../api/mappers'
import type { Pet, Species } from './types'

/**
 * Організація server state тварин: query keys + queryOptions в одному місці.
 * Однакові ключі використовують хуки, loaders (prefetch) і інвалідація.
 *
 * ['pets']                          — усе, що стосується тварин
 * ['pets', 'list', species]         — список порід виду
 * ['pets', 'detail', petId]         — одна порода
 * ['pets', 'detail', petId, 'images'] — галерея (залежить від деталей)
 */
export const petKeys = {
  all: ['pets'] as const,
  lists: () => [...petKeys.all, 'list'] as const,
  list: (species: Species) => [...petKeys.lists(), species] as const,
  detail: (petId: string) => [...petKeys.all, 'detail', petId] as const,
  images: (petId: string) => [...petKeys.detail(petId), 'images'] as const,
}

/** Каталог порід майже не змінюється — тримаємо його свіжим годину. */
const LIST_STALE_TIME = 60 * 60 * 1000
export const GALLERY_SIZE = 8

export const petListQuery = (species: Species) =>
  queryOptions({
    queryKey: petKeys.list(species),
    queryFn: ({ signal }) => petRepository.list(species, signal),
    staleTime: LIST_STALE_TIME,
  })

export function findPetInLists(queryClient: QueryClient, petId: string): Pet | undefined {
  const parsed = parsePetId(petId)
  if (!parsed) return undefined
  return queryClient.getQueryData(petListQuery(parsed.species).queryKey)?.find((pet) => pet.id === petId)
}

/**
 * Деталі тварини. Якщо список уже завантажений — беремо дані з нього (initialData),
 * тож перехід зі списку на сторінку деталей миттєвий і без зайвого запиту.
 */
export const petDetailQuery = (queryClient: QueryClient, petId: string) =>
  queryOptions({
    queryKey: petKeys.detail(petId),
    queryFn: ({ signal }) => petRepository.getById(petId, signal),
    staleTime: LIST_STALE_TIME,
    initialData: () => findPetInLists(queryClient, petId),
    initialDataUpdatedAt: () => {
      const parsed = parsePetId(petId)
      return parsed ? queryClient.getQueryState(petListQuery(parsed.species).queryKey)?.dataUpdatedAt : undefined
    },
  })

export const petImagesQuery = (petId: string) =>
  queryOptions({
    queryKey: petKeys.images(petId),
    queryFn: ({ signal }) => petRepository.getImages(petId, GALLERY_SIZE, signal),
    staleTime: 10 * 60 * 1000,
  })
