import { useQuery, useQueryClient } from '@tanstack/react-query'
import { petDetailQuery, petImagesQuery } from './petQueries'

export function usePet(petId: string) {
  const queryClient = useQueryClient()
  return useQuery(petDetailQuery(queryClient, petId))
}

/**
 * Dependent query: галерея запитується лише після того, як відомо, що тварина існує
 * (enabled), — на неіснуючий id не робимо зайвого запиту за фото.
 */
export function usePetImages(petId: string, enabled: boolean) {
  return useQuery({ ...petImagesQuery(petId), enabled })
}
