import { z } from 'zod'
import {
  HOUSING_VALUES,
  citySchema,
  emailSchema,
  fullNameSchema,
  phoneSchema,
} from '../../profile/model/schema'

export const EXPERIENCE_VALUES = ['none', 'some', 'experienced'] as const
export type Experience = (typeof EXPERIENCE_VALUES)[number]

export const EXPERIENCE_LABELS: Record<Experience, string> = {
  none: 'Це буде мій перший улюбленець',
  some: 'Вже мав(ла) тварину',
  experienced: 'Маю великий досвід',
}

const MAX_DAYS_AHEAD = 60
const DAY_MS = 24 * 60 * 60 * 1000

function startOfToday(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

/** Дата знайомства: не в минулому і не пізніше ніж через 60 днів. */
const visitDateSchema = z
  .string()
  .min(1, 'Оберіть дату знайомства')
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00`).getTime()), 'Некоректна дата')
  .refine((value) => new Date(`${value}T00:00:00`) >= startOfToday(), 'Дата не може бути в минулому')
  .refine(
    (value) => new Date(`${value}T00:00:00`).getTime() <= startOfToday().getTime() + MAX_DAYS_AHEAD * DAY_MS,
    `Можна обрати дату не пізніше ніж через ${MAX_DAYS_AHEAD} днів`,
  )

export const adoptionSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    phone: phoneSchema,
    city: citySchema,
    housing: z.enum(HOUSING_VALUES, { message: 'Оберіть тип житла' }),
    hasOtherPets: z.boolean(),
    otherPetsInfo: z.string().trim().max(200, 'Максимум 200 символів'),
    experience: z.enum(EXPERIENCE_VALUES, { message: 'Оберіть досвід' }),
    visitDate: visitDateSchema,
    motivation: z
      .string()
      .trim()
      .min(30, 'Розкажіть трохи більше (мінімум 30 символів)')
      .max(1000, 'Максимум 1000 символів'),
    agreeToTerms: z.boolean().refine((value) => value, 'Потрібна згода з умовами адопції'),
    saveToProfile: z.boolean(),
  })
  // залежне поле: якщо є інші тварини — треба коротко їх описати
  .superRefine((values, ctx) => {
    if (values.hasOtherPets && values.otherPetsInfo.length < 3) {
      ctx.addIssue({
        code: 'custom',
        path: ['otherPetsInfo'],
        message: 'Опишіть, які тварини вже живуть з вами',
      })
    }
  })

export type AdoptionFormValues = z.input<typeof adoptionSchema>
export type AdoptionFormData = z.output<typeof adoptionSchema>

export function toDateInputValue(date: Date): string {
  const offset = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function maxVisitDate(): string {
  return toDateInputValue(new Date(startOfToday().getTime() + MAX_DAYS_AHEAD * DAY_MS))
}
