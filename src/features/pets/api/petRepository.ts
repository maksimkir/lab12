import { apiConfig, apiKeyHeaders } from '../../../shared/api/config'
import { ApiError } from '../../../shared/api/errors'
import { createHttpClient } from '../../../shared/api/httpClient'
import type { CatBreedDto, DogBreedDto, ImageDto } from './dto'
import { catToPet, dogToPet, parsePetId, toPetImage } from './mappers'
import type { Pet, PetImage, Species } from '../model/types'

/**
 * Repository для тварин. Приховує від UI:
 *  - що собаки й коти приходять із двох різних API (TheDogAPI, TheCatAPI);
 *  - endpoint-и (/breeds, /breeds/:id, /images/search) і формат DTO;
 *  - побудову id (dog-1, cat-abys) та посилань на фото.
 * Хуки й компоненти викликають лише list / getById / getImages.
 */

const clients: Record<Species, ReturnType<typeof createHttpClient>> = {
  dog: createHttpClient({ baseUrl: apiConfig.dogApiUrl, headers: apiKeyHeaders(apiConfig.dogApiKey) }),
  cat: createHttpClient({ baseUrl: apiConfig.catApiUrl, headers: apiKeyHeaders(apiConfig.catApiKey) }),
}

/** TheDogAPI на неіснуючий id відповідає 200 з порожнім об'єктом — перевіряємо, що порода справжня. */
function isBreed<T extends { name: string }>(value: Partial<T>): value is T {
  return typeof value.name === 'string'
}

function notFound(petId: string): ApiError {
  return new ApiError('http', `Pet '${petId}' not found`, 404)
}

export const petRepository = {
  /** GET /breeds — усі породи одного виду. */
  async list(species: Species, signal?: AbortSignal): Promise<Pet[]> {
    if (species === 'dog') {
      const breeds = await clients.dog.get<DogBreedDto[]>('breeds', { signal })
      return breeds.map(dogToPet)
    }
    const breeds = await clients.cat.get<CatBreedDto[]>('breeds', { signal })
    return breeds.map(catToPet)
  },

  /** GET /breeds/:id — одна порода. */
  async getById(petId: string, signal?: AbortSignal): Promise<Pet> {
    const parsed = parsePetId(petId)
    if (!parsed) throw notFound(petId)
    const { species, breedId } = parsed

    if (species === 'dog') {
      const breed = await clients.dog.get<Partial<DogBreedDto>>(`breeds/${breedId}`, { signal })
      if (!isBreed(breed)) throw notFound(petId)
      return dogToPet(breed)
    }
    const breed = await clients.cat.get<Partial<CatBreedDto>>(`breeds/${breedId}`, { signal })
    if (!isBreed(breed)) throw notFound(petId)
    return catToPet(breed)
  },

  /** GET /images/search?breed_ids=… — галерея фото породи. */
  async getImages(petId: string, limit: number, signal?: AbortSignal): Promise<PetImage[]> {
    const parsed = parsePetId(petId)
    if (!parsed) throw notFound(petId)
    const images = await clients[parsed.species].get<ImageDto[]>('images/search', {
      query: { breed_ids: parsed.breedId, limit, order: 'ASC' },
      signal,
    })
    // унікальні фото (API без ключа може повертати дублікати)
    return [...new Map(images.map((image) => [image.id, toPetImage(image)])).values()]
  },
}
