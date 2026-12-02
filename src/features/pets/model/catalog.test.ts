import { describe, expect, it } from 'vitest'
import type { Pet } from './types'
import { filterPets, paginate, parseCatalogParams, selectCatalogPage, sortPets, toSearchParams } from './catalog'

function pet(overrides: Partial<Pet>): Pet {
  return {
    id: 'dog-1',
    species: 'dog',
    breedId: '1',
    name: 'Akita',
    description: '',
    temperament: [],
    origin: null,
    group: null,
    lifeSpan: null,
    weightKg: null,
    size: null,
    imageUrl: null,
    traits: [],
    hypoallergenic: false,
    ...overrides,
  }
}

const pets = [
  pet({ id: 'dog-1', name: 'Beagle', size: 'small', lifeSpan: { min: 12, max: 15 }, weightKg: { min: 9, max: 11 }, temperament: ['Friendly'] }),
  pet({ id: 'dog-2', name: 'Akita', size: 'large', lifeSpan: { min: 10, max: 12 }, weightKg: { min: 32, max: 59 }, origin: 'Japan' }),
  pet({ id: 'cat-abys', species: 'cat', breedId: 'abys', name: 'Abyssinian', size: 'small', lifeSpan: { min: 14, max: 15 }, weightKg: { min: 3, max: 5 } }),
  pet({ id: 'cat-x', species: 'cat', breedId: 'x', name: 'Unknown cat' }),
]

describe('parseCatalogParams', () => {
  it('replaces invalid values with defaults', () => {
    const params = parseCatalogParams(new URLSearchParams('species=bird&size=huge&sort=random&page=-2&q=%20aki%20'))
    expect(params).toEqual({ species: 'all', size: 'all', sort: 'name-asc', page: 1, q: 'aki' })
  })

  it('round-trips through toSearchParams and omits defaults', () => {
    const search = toSearchParams({ species: 'cat', q: '', size: 'all', sort: 'weight-desc', page: 2 })
    expect(search.toString()).toBe('species=cat&sort=weight-desc&page=2')
    expect(parseCatalogParams(search).sort).toBe('weight-desc')
  })
})

describe('filterPets', () => {
  it('filters by species, size and text query (name, origin, temperament)', () => {
    expect(filterPets(pets, { species: 'cat', size: 'all', q: '' }).map((p) => p.id)).toEqual(['cat-abys', 'cat-x'])
    expect(filterPets(pets, { species: 'all', size: 'small', q: '' })).toHaveLength(2)
    expect(filterPets(pets, { species: 'all', size: 'all', q: 'japan' }).map((p) => p.id)).toEqual(['dog-2'])
    expect(filterPets(pets, { species: 'all', size: 'all', q: 'FRIEND' }).map((p) => p.id)).toEqual(['dog-1'])
  })
})

describe('sortPets', () => {
  it('sorts by name both ways', () => {
    expect(sortPets(pets, 'name-asc')[0].name).toBe('Abyssinian')
    expect(sortPets(pets, 'name-desc')[0].name).toBe('Unknown cat')
  })

  it('puts unknown values last when sorting by numbers', () => {
    expect(sortPets(pets, 'weight-asc').map((p) => p.id)).toEqual(['cat-abys', 'dog-1', 'dog-2', 'cat-x'])
    expect(sortPets(pets, 'weight-desc').at(-1)?.id).toBe('cat-x')
    expect(sortPets(pets, 'lifespan-desc')[0].id).toBe('cat-abys')
  })

  it('does not mutate the source array', () => {
    const copy = [...pets]
    sortPets(pets, 'name-desc')
    expect(pets).toEqual(copy)
  })
})

describe('paginate', () => {
  it('clamps the page into the valid range', () => {
    const items = Array.from({ length: 25 }, (_, i) => pet({ id: `dog-${i}` }))
    expect(paginate(items, 3, 12)).toMatchObject({ page: 3, totalPages: 3, total: 25 })
    expect(paginate(items, 3, 12).items).toHaveLength(1)
    expect(paginate(items, 99, 12).page).toBe(3)
    expect(paginate([], 5, 12)).toMatchObject({ page: 1, totalPages: 1, items: [] })
  })

  it('combines filter, sort and pagination', () => {
    const page = selectCatalogPage(pets, { species: 'dog', q: '', size: 'all', sort: 'name-asc', page: 1 })
    expect(page.items.map((p) => p.name)).toEqual(['Akita', 'Beagle'])
  })
})
