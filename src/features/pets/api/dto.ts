/**
 * DTO — формат даних TheDogAPI / TheCatAPI "як є". Поза features/pets/api він не використовується:
 * repository перетворює DTO на доменну модель Pet.
 */
interface MeasureDto {
  imperial?: string
  metric?: string
}

interface ImageRefDto {
  id?: string
  url?: string
}

interface BaseBreedDto {
  name: string
  temperament?: string
  origin?: string
  life_span?: string
  weight?: MeasureDto
  reference_image_id?: string
  image?: ImageRefDto
}

export interface DogBreedDto extends BaseBreedDto {
  id: number
  bred_for?: string
  breed_group?: string
  height?: MeasureDto
  description?: string
}

export interface CatBreedDto extends BaseBreedDto {
  id: string
  description?: string
  indoor?: number
  hypoallergenic?: number
  affection_level?: number
  child_friendly?: number
  dog_friendly?: number
  energy_level?: number
  grooming?: number
  intelligence?: number
  social_needs?: number
  stranger_friendly?: number
}

export interface ImageDto {
  id: string
  url: string
  width?: number
  height?: number
}
