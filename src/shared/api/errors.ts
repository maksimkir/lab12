/**
 * Централізована нормалізація помилок: будь-яка помилка (мережа, HTTP-статус,
 * зламаний JSON, скасування) перетворюється на ApiError з однаковою формою.
 * UI працює лише з ApiError і не розбирає "сирі" помилки fetch.
 */
export type ApiErrorKind = 'http' | 'network' | 'parse' | 'abort' | 'unknown'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  /** HTTP-статус, якщо сервер відповів. */
  readonly status: number | null

  constructor(kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  // fetch кидає DOMException з name === 'AbortError' після AbortController.abort()
  if (error instanceof DOMException && error.name === 'AbortError') {
    return new ApiError('abort', 'Request aborted')
  }
  // fetch кидає TypeError, коли сервер недоступний (немає мережі, CORS, DNS)
  if (error instanceof TypeError) return new ApiError('network', error.message)
  if (error instanceof Error) return new ApiError('unknown', error.message)
  return new ApiError('unknown', String(error))
}

export function isNotFoundError(error: unknown): boolean {
  return normalizeError(error).status === 404
}

/** Чи має сенс автоматично повторити запит (мережа, 5xx, 429). 4xx — ні. */
export function isRetryableError(error: unknown): boolean {
  const { kind, status } = normalizeError(error)
  if (kind === 'network') return true
  if (kind !== 'http' || status === null) return false
  return status >= 500 || status === 429
}

/** Зрозуміле користувачу повідомлення замість технічного тексту помилки. */
export function getErrorMessage(error: unknown): string {
  const apiError = normalizeError(error)
  switch (apiError.kind) {
    case 'network':
      return 'Не вдалося з’єднатися із сервером. Перевірте підключення до інтернету.'
    case 'parse':
      return 'Сервер повернув некоректні дані.'
    case 'abort':
      return 'Запит скасовано.'
    case 'http':
      if (apiError.status === 401 || apiError.status === 403) {
        return 'API відхилив запит: потрібен дійсний API-ключ (VITE_DOG_API_KEY / VITE_CAT_API_KEY).'
      }
      if (apiError.status === 404) return 'Нічого не знайдено за цією адресою.'
      if (apiError.status === 429) return 'Забагато запитів. Зачекайте трохи й спробуйте знову.'
      if (apiError.status !== null && apiError.status >= 500) {
        return 'Сервер тимчасово недоступний. Спробуйте пізніше.'
      }
      return `Помилка запиту (${apiError.status}): ${apiError.message}`
    default:
      return 'Сталася неочікувана помилка.'
  }
}
