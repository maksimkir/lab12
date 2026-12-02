/** Доменна модель — те, з чим працює UI. Не залежить від формату конкретного API. */
export type Species = 'dog' | 'cat'
export type PetSize = 'small' | 'medium' | 'large'

export interface NumberRange {
  min: number
  max: number
}

export interface PetTrait {
  key: string
  label: string
  /** Оцінка 1–5. */
  value: number
}

export interface Pet {
  /** Унікальний id у застосунку: dog-1, cat-abys. */
  id: string
  species: Species
  /** id породи в API конкретного виду. */
  breedId: string
  name: string
  description: string
  temperament: string[]
  origin: string | null
  group: string | null
  lifeSpan: NumberRange | null
  weightKg: NumberRange | null
  size: PetSize | null
  imageUrl: string | null
  traits: PetTrait[]
  hypoallergenic: boolean
}

export interface PetImage {
  id: string
  url: string
  width: number | null
  height: number | null
}

export const SPECIES_LABELS: Record<Species, string> = {
  dog: 'Собака',
  cat: 'Кіт',
}

export const SIZE_LABELS: Record<PetSize, string> = {
  small: 'Малий',
  medium: 'Середній',
  large: 'Великий',
}
