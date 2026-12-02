import { describe, expect, it } from 'vitest'
import { catToPet, dogToPet, parsePetId, parseRange, sizeFromWeight } from './mappers'

describe('parseRange', () => {
  it('parses API strings of different shapes', () => {
    expect(parseRange('10 - 12 years')).toEqual({ min: 10, max: 12 })
    expect(parseRange('12 – 15')).toEqual({ min: 12, max: 15 })
    expect(parseRange('23')).toEqual({ min: 23, max: 23 })
    expect(parseRange('NaN')).toBeNull()
    expect(parseRange(undefined)).toBeNull()
  })
})

describe('sizeFromWeight', () => {
  it('maps average weight to size', () => {
    expect(sizeFromWeight({ min: 3, max: 6 })).toBe('small')
    expect(sizeFromWeight({ min: 18, max: 25 })).toBe('medium')
    expect(sizeFromWeight({ min: 30, max: 40 })).toBe('large')
    expect(sizeFromWeight(null)).toBeNull()
  })
})

describe('parsePetId', () => {
  it('splits species and breed id', () => {
    expect(parsePetId('dog-12')).toEqual({ species: 'dog', breedId: '12' })
    expect(parsePetId('cat-abys')).toEqual({ species: 'cat', breedId: 'abys' })
    expect(parsePetId('bird-1')).toBeNull()
  })
})

describe('DTO → Pet', () => {
  it('maps a dog breed and builds the image URL from reference_image_id', () => {
    const pet = dogToPet({
      id: 1,
      name: 'Affenpinscher',
      bred_for: 'Small rodent hunting',
      breed_group: 'Toy',
      life_span: '10 - 12 years',
      temperament: 'Stubborn, Curious, Playful',
      weight: { metric: '3 - 6' },
      reference_image_id: 'BJa4kxc4X',
    })
    expect(pet).toMatchObject({
      id: 'dog-1',
      species: 'dog',
      size: 'small',
      group: 'Toy',
      temperament: ['Stubborn', 'Curious', 'Playful'],
      imageUrl: 'https://cdn2.thedogapi.com/images/BJa4kxc4X.jpg',
    })
    expect(pet.description).toContain('Small rodent hunting')
  })

  it('maps a cat breed with traits and hypoallergenic flag', () => {
    const pet = catToPet({
      id: 'sphy',
      name: 'Sphynx',
      description: 'Hairless cat',
      weight: { metric: '3 - 5' },
      affection_level: 5,
      energy_level: 3,
      hypoallergenic: 1,
      image: { url: 'https://example.com/sphy.jpg' },
    })
    expect(pet.id).toBe('cat-sphy')
    expect(pet.hypoallergenic).toBe(true)
    expect(pet.imageUrl).toBe('https://example.com/sphy.jpg')
    expect(pet.traits.map((t) => t.key)).toEqual(['affection_level', 'energy_level'])
  })
})
