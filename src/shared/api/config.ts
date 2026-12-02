/**
 * Адреси API. Усі мають значення за замовчуванням, тож застосунок запускається без .env;
 * змінні оточення дозволяють підмінити API (наприклад, на локальний mock) або додати ключ.
 */
const env = import.meta.env

export const apiConfig = {
  dogApiUrl: env.VITE_DOG_API_URL || 'https://api.thedogapi.com/v1',
  catApiUrl: env.VITE_CAT_API_URL || 'https://api.thecatapi.com/v1',
  dogApiKey: env.VITE_DOG_API_KEY || '',
  catApiKey: env.VITE_CAT_API_KEY || '',
  adoptionApiUrl: env.VITE_ADOPTION_API_URL || 'https://dummyjson.com',
} as const

export function apiKeyHeaders(key: string): Record<string, string> {
  return key ? { 'x-api-key': key } : {}
}
