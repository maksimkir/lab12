import { ApiError, normalizeError } from './errors'

/**
 * HTTP client — єдине місце, яке знає про fetch, формування URL, заголовки й формат помилок.
 * Він нічого не знає про тварин чи заявки: доменну логіку містять repository.
 *
 * Застосунок працює з кількома API (TheDogAPI, TheCatAPI, API заявок), тому client
 * створюється фабрикою: кожен API отримує свій baseUrl і свої заголовки (наприклад, x-api-key).
 */

type QueryValue = string | number | boolean | undefined
export type QueryParams = Record<string, QueryValue>

export interface RequestOptions {
  query?: QueryParams
  /** AbortSignal для скасування запиту; TanStack Query передає його в queryFn. */
  signal?: AbortSignal
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpClientConfig {
  baseUrl: string
  headers?: Record<string, string>
}

export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, body: unknown, options?: RequestOptions): Promise<T>
  delete<T>(path: string, options?: RequestOptions): Promise<T>
}

export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = new URL(`${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
  }
  return url.toString()
}

/** Дістає текст помилки з тіла відповіді ({ message: '...' }) або бере статус. */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json()
    if (typeof data === 'object' && data !== null && 'message' in data) {
      return String((data as { message: unknown }).message)
    }
  } catch {
    // тіло порожнє або не JSON — повертаємо стандартний текст статусу
  }
  return response.statusText || 'Request failed'
}

export function createHttpClient({ baseUrl, headers = {} }: HttpClientConfig): HttpClient {
  async function request<T>(method: HttpMethod, path: string, body: unknown, options: RequestOptions = {}) {
    let response: Response
    try {
      response = await fetch(buildUrl(baseUrl, path, options.query), {
        method,
        signal: options.signal,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch (error) {
      // мережа або скасування — усе в одному форматі
      throw normalizeError(error)
    }

    if (!response.ok) {
      throw new ApiError('http', await readErrorMessage(response), response.status)
    }

    try {
      return (await response.json()) as T
    } catch (error) {
      const normalized = normalizeError(error)
      if (normalized.kind === 'abort') throw normalized
      throw new ApiError('parse', 'Response is not valid JSON')
    }
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
    delete: (path, options) => request('DELETE', path, undefined, options),
  }
}
