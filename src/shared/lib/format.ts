import type { NumberRange } from '../../features/pets/model/types'

export function formatRange(range: NumberRange | null, unit: string): string {
  if (!range) return 'Немає даних'
  return range.min === range.max ? `${range.min} ${unit}` : `${range.min}–${range.max} ${unit}`
}

const dateFormatter = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
const dateTimeFormatter = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeStyle: 'short' })

export const formatDate = (value: string) => dateFormatter.format(new Date(value.length === 10 ? `${value}T00:00:00` : value))
export const formatDateTime = (value: string) => dateTimeFormatter.format(new Date(value))

/** Українська форма множини: 1 тварина, 2 тварини, 5 тварин. */
export function plural(count: number, [one, few, many]: [string, string, string]): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}
