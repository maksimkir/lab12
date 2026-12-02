import type { Housing } from '../../profile/model/schema'
import type { Species } from '../../pets/model/types'
import type { AdoptionFormData, Experience } from './schema'

export type ApplicationStatus = 'submitted' | 'withdrawn'

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  submitted: 'Подана',
  withdrawn: 'Відкликана',
}

/** Знімок тварини на момент подання: заявка — документ, вона не має змінюватись разом із каталогом. */
export interface ApplicationPet {
  id: string
  name: string
  species: Species
  imageUrl: string | null
}

export interface AdoptionApplication {
  id: string
  /** Номер заявки, отриманий від сервера. */
  reference: string
  pet: ApplicationPet
  applicant: {
    fullName: string
    email: string
    phone: string
    city: string
    housing: Housing
    hasOtherPets: boolean
    otherPetsInfo: string
  }
  experience: Experience
  visitDate: string
  motivation: string
  status: ApplicationStatus
  createdAt: string
  updatedAt: string
}

export interface SubmitApplicationInput {
  pet: ApplicationPet
  form: AdoptionFormData
}
