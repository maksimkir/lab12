import { apiConfig } from '../../../shared/api/config'
import { createHttpClient } from '../../../shared/api/httpClient'
import type { AdoptionApplication, SubmitApplicationInput } from '../model/types'

/**
 * Repository заявок. Заявка надсилається справжнім HTTP-запитом (POST /posts/add у DummyJSON),
 * тож у UI є реальні стани pending / error / retry. Навчальний API не зберігає дані,
 * тому історію заявок застосунок веде сам (applicationsStore), а сервер видає номер заявки.
 */

interface CreatePostDto {
  title: string
  body: string
  userId: number
  tags: string[]
}

interface CreatedPostDto {
  id: number
}

const client = createHttpClient({ baseUrl: apiConfig.adoptionApiUrl })
const DEMO_USER_ID = 1

function toPayload({ pet, form }: SubmitApplicationInput): CreatePostDto {
  return {
    title: `Adoption application: ${pet.name}`,
    body: JSON.stringify({
      petId: pet.id,
      applicant: { name: form.fullName, email: form.email, phone: form.phone, city: form.city },
      housing: form.housing,
      experience: form.experience,
      visitDate: form.visitDate,
      motivation: form.motivation,
    }),
    userId: DEMO_USER_ID,
    tags: ['adoption', pet.species],
  }
}

function buildReference(serverId: number, date: Date): string {
  // сервер повертає однаковий id для всіх нових записів, тож додаємо мітку часу
  return `PAW-${serverId}-${date.getTime().toString(36).slice(-5).toUpperCase()}`
}

export const adoptionRepository = {
  async submit(input: SubmitApplicationInput): Promise<AdoptionApplication> {
    const created = await client.post<CreatedPostDto>('posts/add', toPayload(input))
    const now = new Date()
    const { form, pet } = input
    return {
      id: crypto.randomUUID(),
      reference: buildReference(created.id, now),
      pet,
      applicant: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        city: form.city,
        housing: form.housing,
        hasOtherPets: form.hasOtherPets,
        otherPetsInfo: form.hasOtherPets ? form.otherPetsInfo : '',
      },
      experience: form.experience,
      visitDate: form.visitDate,
      motivation: form.motivation,
      status: 'submitted',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
  },
}
