import type { Pet, PetSize, Species } from './types'

/**
 * Чиста логіка каталогу: фільтрація, сортування, пагінація.
 * API порід не підтримує пошук/сортування на сервері, тому все робиться на клієнті
 * над закешованим списком — без нових запитів при зміні фільтрів.
 */

export type SpeciesFilter = Species | 'all'
export type SizeFilter = PetSize | 'all'
export type SortOption = 'name-asc' | 'name-desc' | 'lifespan-desc' | 'weight-asc' | 'weight-desc'

export interface CatalogParams {
  species: SpeciesFilter
  q: string
  size: SizeFilter
  sort: SortOption
  page: number
}

export const PAGE_SIZE = 12

export const DEFAULT_CATALOG_PARAMS: CatalogParams = {
  species: 'all',
  q: '',
  size: 'all',
  sort: 'name-asc',
  page: 1,
}

export const SORT_LABELS: Record<SortOption, string> = {
  'name-asc': 'Назва А→Я',
  'name-desc': 'Назва Я→А',
  'lifespan-desc': 'Довше живуть',
  'weight-asc': 'Спершу легші',
  'weight-desc': 'Спершу важчі',
}

const SPECIES_VALUES: SpeciesFilter[] = ['all', 'dog', 'cat']
const SIZE_VALUES: SizeFilter[] = ['all', 'small', 'medium', 'large']
const SORT_VALUES = Object.keys(SORT_LABELS) as SortOption[]

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback
}

/** URLSearchParams → валідні параметри каталогу (некоректні значення замінюються дефолтними). */
export function parseCatalogParams(searchParams: URLSearchParams): CatalogParams {
  const page = Number.parseInt(searchParams.get('page') ?? '', 10)
  return {
    species: pick(searchParams.get('species'), SPECIES_VALUES, DEFAULT_CATALOG_PARAMS.species),
    q: (searchParams.get('q') ?? '').trim(),
    size: pick(searchParams.get('size'), SIZE_VALUES, DEFAULT_CATALOG_PARAMS.size),
    sort: pick(searchParams.get('sort'), SORT_VALUES, DEFAULT_CATALOG_PARAMS.sort),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

/** Параметри → URLSearchParams; дефолтні значення в URL не пишемо, щоб посилання були короткими. */
export function toSearchParams(params: CatalogParams): URLSearchParams {
  const result = new URLSearchParams()
  for (const key of Object.keys(DEFAULT_CATALOG_PARAMS) as Array<keyof CatalogParams>) {
    const value = params[key]
    if (value !== DEFAULT_CATALOG_PARAMS[key] && value !== '') result.set(key, String(value))
  }
  return result
}

function matchesQuery(pet: Pet, query: string): boolean {
  if (!query) return true
  const needle = query.toLowerCase()
  return [pet.name, pet.origin ?? '', pet.group ?? '', ...pet.temperament].some((value) =>
    value.toLowerCase().includes(needle),
  )
}

const average = (range: { min: number; max: number } | null) => (range ? (range.min + range.max) / 2 : null)

/** Порівняння з невідомими значеннями (null) — завжди в кінці списку. */
function compareNullable(a: number | null, b: number | null, direction: 1 | -1): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return (a - b) * direction
}

export function filterPets(pets: Pet[], { q, size, species }: Pick<CatalogParams, 'q' | 'size' | 'species'>) {
  return pets.filter(
    (pet) =>
      (species === 'all' || pet.species === species) &&
      (size === 'all' || pet.size === size) &&
      matchesQuery(pet, q),
  )
}

export function sortPets(pets: Pet[], sort: SortOption): Pet[] {
  const byName = (a: Pet, b: Pet) => a.name.localeCompare(b.name, 'en')
  const sorted = [...pets]
  switch (sort) {
    case 'name-asc':
      return sorted.sort(byName)
    case 'name-desc':
      return sorted.sort((a, b) => byName(b, a))
    case 'lifespan-desc':
      return sorted.sort((a, b) => compareNullable(average(a.lifeSpan), average(b.lifeSpan), -1) || byName(a, b))
    case 'weight-asc':
      return sorted.sort((a, b) => compareNullable(average(a.weightKg), average(b.weightKg), 1) || byName(a, b))
    case 'weight-desc':
      return sorted.sort((a, b) => compareNullable(average(a.weightKg), average(b.weightKg), -1) || byName(a, b))
  }
}

export interface CatalogPage {
  items: Pet[]
  total: number
  page: number
  totalPages: number
}

export function paginate(pets: Pet[], page: number, pageSize = PAGE_SIZE): CatalogPage {
  const totalPages = Math.max(1, Math.ceil(pets.length / pageSize))
  const safePage = Math.min(Math.max(page, 1), totalPages)
  const start = (safePage - 1) * pageSize
  return { items: pets.slice(start, start + pageSize), total: pets.length, page: safePage, totalPages }
}

export function selectCatalogPage(pets: Pet[], params: CatalogParams): CatalogPage {
  return paginate(sortPets(filterPets(pets, params), params.sort), params.page)
}
