import { describe, expect, it } from 'vitest'
import { adoptionSchema, toDateInputValue, type AdoptionFormValues } from './schema'

const tomorrow = toDateInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000))

const valid: AdoptionFormValues = {
  fullName: 'Олена Коваль',
  email: 'olena@example.com',
  phone: '+380 67 123 45 67',
  city: 'Київ',
  housing: 'apartment',
  hasOtherPets: false,
  otherPetsInfo: '',
  experience: 'some',
  visitDate: tomorrow,
  motivation: 'Маємо досвід і багато часу для прогулянок щодня.',
  agreeToTerms: true,
  saveToProfile: false,
}

const errorPaths = (values: AdoptionFormValues) =>
  adoptionSchema.safeParse(values).error?.issues.map((issue) => issue.path.join('.')) ?? []

describe('adoptionSchema', () => {
  it('accepts a valid application', () => {
    expect(adoptionSchema.safeParse(valid).success).toBe(true)
  })

  it('validates contacts', () => {
    expect(errorPaths({ ...valid, email: 'not-email', phone: '123', fullName: 'A1' })).toEqual(
      expect.arrayContaining(['email', 'phone', 'fullName']),
    )
  })

  it('rejects past or too distant visit dates', () => {
    expect(errorPaths({ ...valid, visitDate: '2020-01-01' })).toContain('visitDate')
    const farFuture = toDateInputValue(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000))
    expect(errorPaths({ ...valid, visitDate: farFuture })).toContain('visitDate')
  })

  it('requires other pets info only when hasOtherPets is checked', () => {
    expect(errorPaths({ ...valid, hasOtherPets: true })).toContain('otherPetsInfo')
    expect(errorPaths({ ...valid, hasOtherPets: true, otherPetsInfo: 'Кіт, 3 роки' })).toEqual([])
  })

  it('requires agreement and a meaningful motivation', () => {
    expect(errorPaths({ ...valid, agreeToTerms: false, motivation: 'Хочу' })).toEqual(
      expect.arrayContaining(['agreeToTerms', 'motivation']),
    )
  })
})
