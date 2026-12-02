import { z } from 'zod'

/** Спільні правила для контактних даних (профіль і заявка). */
export const HOUSING_VALUES = ['apartment', 'house', 'house-yard'] as const
export type Housing = (typeof HOUSING_VALUES)[number]

export const HOUSING_LABELS: Record<Housing, string> = {
  apartment: 'Квартира',
  house: 'Будинок',
  'house-yard': 'Будинок з подвір’ям',
}

export const fullNameSchema = z
  .string()
  .trim()
  .min(3, 'Вкажіть ім’я та прізвище (мінімум 3 символи)')
  .max(80, 'Максимум 80 символів')
  .regex(/^[\p{L}\s'’-]+$/u, 'Лише літери, пробіли, апостроф і дефіс')

export const emailSchema = z.string().trim().min(1, 'Вкажіть email').pipe(z.email('Некоректний email'))

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{10,18}$/, 'Формат: +380 67 123 45 67')
  .refine((value) => value.replace(/\D/g, '').length >= 10, 'Номер має містити щонайменше 10 цифр')

export const citySchema = z.string().trim().min(2, 'Вкажіть місто').max(60, 'Максимум 60 символів')

export const profileSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  city: citySchema,
  housing: z.enum(HOUSING_VALUES, { message: 'Оберіть тип житла' }),
  hasOtherPets: z.boolean(),
})

export type ProfileFormValues = z.input<typeof profileSchema>
export type Profile = z.output<typeof profileSchema>
