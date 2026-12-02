import type { CatBreedDto, DogBreedDto, ImageDto } from './dto'
import type { NumberRange, Pet, PetImage, PetSize, PetTrait, Species } from '../model/types'

/** Mapping DTO → domain. Тут же — розбір "брудних" рядків API ("10 - 12 years", "3 - 7"). */

export function parseRange(value: string | undefined): NumberRange | null {
  if (!value) return null
  const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter(Number.isFinite)
  if (numbers.length === 0) return null
  return { min: Math.min(...numbers), max: Math.max(...numbers) }
}

export function sizeFromWeight(weight: NumberRange | null): PetSize | null {
  if (!weight) return null
  const average = (weight.min + weight.max) / 2
  if (average <= 10) return 'small'
  if (average <= 25) return 'medium'
  return 'large'
}

export function splitTemperament(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const IMAGE_CDN: Record<Species, string> = {
  dog: 'https://cdn2.thedogapi.com/images',
  cat: 'https://cdn2.thecatapi.com/images',
}

function imageUrl(species: Species, dto: { image?: { url?: string }; reference_image_id?: string }) {
  if (dto.image?.url) return dto.image.url
  if (dto.reference_image_id) return `${IMAGE_CDN[species]}/${dto.reference_image_id}.jpg`
  return null
}

export function toPetId(species: Species, breedId: string | number): string {
  return `${species}-${breedId}`
}

/** "dog-12" → { species: 'dog', breedId: '12' }; некоректний id → null. */
export function parsePetId(petId: string): { species: Species; breedId: string } | null {
  const match = /^(dog|cat)-(.+)$/.exec(petId)
  if (!match) return null
  return { species: match[1] as Species, breedId: match[2] }
}

export function dogToPet(dto: DogBreedDto): Pet {
  const weightKg = parseRange(dto.weight?.metric)
  const temperament = splitTemperament(dto.temperament)
  const parts = [
    dto.bred_for && `Виведена для: ${dto.bred_for}.`,
    dto.breed_group && `Група: ${dto.breed_group}.`,
    temperament.length > 0 && `Характер: ${temperament.slice(0, 4).join(', ').toLowerCase()}.`,
  ].filter(Boolean)

  return {
    id: toPetId('dog', dto.id),
    species: 'dog',
    breedId: String(dto.id),
    name: dto.name,
    description: dto.description || parts.join(' ') || 'Опис ще не додано.',
    temperament,
    origin: dto.origin?.trim() || null,
    group: dto.breed_group?.trim() || null,
    lifeSpan: parseRange(dto.life_span),
    weightKg,
    size: sizeFromWeight(weightKg),
    imageUrl: imageUrl('dog', dto),
    traits: [],
    hypoallergenic: false,
  }
}

const CAT_TRAITS: Array<[keyof CatBreedDto, string]> = [
  ['affection_level', 'Ласкавість'],
  ['child_friendly', 'Дружній до дітей'],
  ['dog_friendly', 'Дружній до собак'],
  ['energy_level', 'Енергійність'],
  ['grooming', 'Догляд за шерстю'],
  ['intelligence', 'Інтелект'],
]

export function catToPet(dto: CatBreedDto): Pet {
  const weightKg = parseRange(dto.weight?.metric)
  const traits: PetTrait[] = CAT_TRAITS.flatMap(([key, label]) => {
    const value = dto[key]
    return typeof value === 'number' && value > 0 ? [{ key, label, value }] : []
  })

  return {
    id: toPetId('cat', dto.id),
    species: 'cat',
    breedId: dto.id,
    name: dto.name,
    description: dto.description?.trim() || 'Опис ще не додано.',
    temperament: splitTemperament(dto.temperament),
    origin: dto.origin?.trim() || null,
    group: dto.indoor ? 'Домашній' : null,
    lifeSpan: parseRange(dto.life_span),
    weightKg,
    size: sizeFromWeight(weightKg),
    imageUrl: imageUrl('cat', dto),
    traits,
    hypoallergenic: dto.hypoallergenic === 1,
  }
}

export function toPetImage(dto: ImageDto): PetImage {
  return { id: dto.id, url: dto.url, width: dto.width ?? null, height: dto.height ?? null }
}
