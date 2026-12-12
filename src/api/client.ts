import type { z } from 'zod'
import { citiesSchema, errorBodySchema, vacanciesPageSchema, vacancySchema } from './schemas'
import type { City, VacanciesPage, VacanciesQuery, Vacancy } from './types'

type ApiErrorKind =
  /** Сервер відповів статусом 4xx/5xx. */
  | 'http'
  /** Запит не дійшов: немає мережі, CORS. */
  | 'network'
  /** Відповідь прийшла, але не відповідає схемі (api/schemas.ts). */
  | 'invalid-response'

export class ApiError extends Error {
  /** HTTP-статус; 0 — запит не дійшов. */
  readonly status: number
  readonly kind: ApiErrorKind
  /** Помилки валідації параметрів (422), наприклад `{ salaryFrom: 'Вкажіть ціле число' }`. */
  readonly fieldErrors: Readonly<Record<string, string>>

  constructor(
    status: number,
    message: string,
    {
      fieldErrors = {},
      kind = status === 0 ? 'network' : 'http',
      cause,
    }: { fieldErrors?: Record<string, string>; kind?: ApiErrorKind; cause?: unknown } = {},
  ) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.kind = kind
    this.fieldErrors = fieldErrors
  }

  get isNotFound() {
    return this.kind === 'http' && this.status === 404
  }

  get isNetwork() {
    return this.kind === 'network'
  }

  get isInvalidResponse() {
    return this.kind === 'invalid-response'
  }
}

function getBaseUrl(): string {
  const url = import.meta.env.VITE_API_BASE_URL
  if (!url) {
    throw new Error('Не задано VITE_API_BASE_URL. Див. .env.example та README.')
  }
  return url.replace(/\/+$/, '')
}

async function readErrorBody(res: Response) {
  try {
    const parsed = errorBodySchema.safeParse(await res.json())
    return parsed.success ? parsed.data : {}
  } catch {
    return {}
  }
}

async function send(path: string, init?: RequestInit): Promise<Response> {
  const label = `${init?.method ?? 'GET'} ${path}`
  let res: Response
  try {
    res = await fetch(`${getBaseUrl()}${path}`, init)
  } catch (error) {
    // Скасування запиту (React Query, unmount) — не помилка, прокидаємо як є
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, `${label} → мережа недоступна`, { cause: error })
  }

  if (!res.ok) {
    const body = await readErrorBody(res)
    throw new ApiError(res.status, body.message ?? `${label} → ${res.status}`, {
      fieldErrors: body.errors,
    })
  }
  return res
}

/** Запит із перевіркою відповіді схемою. Невідповідність — ApiError('invalid-response'). */
async function request<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  init?: RequestInit,
): Promise<z.infer<Schema>> {
  const res = await send(path, init)
  const label = `${init?.method ?? 'GET'} ${path}`

  let json: unknown
  try {
    json = await res.json()
  } catch (error) {
    throw new ApiError(res.status, `${label} → відповідь не JSON`, {
      kind: 'invalid-response',
      cause: error,
    })
  }

  const parsed = schema.safeParse(json)
  if (!parsed.success) {
    // Деталі розбіжності — у cause (видно в консолі й DevTools), користувачу — загальний текст
    throw new ApiError(res.status, `${label} → неочікуваний формат відповіді`, {
      kind: 'invalid-response',
      cause: parsed.error,
    })
  }
  return parsed.data
}

/** Запит без тіла відповіді (204). */
async function requestNoContent(path: string, init?: RequestInit): Promise<void> {
  await send(path, init)
}

/** Збирає query string для GET /vacancies. Порожні й типові значення не передаються. */
export function buildVacanciesSearch(query: VacanciesQuery): string {
  const params = new URLSearchParams()
  // API шукає за точним рядком: «  » дає 0 результатів, тож пробіли обрізаємо
  const q = query.q?.trim()
  if (q) params.set('q', q)
  if (query.city !== undefined) params.set('city', String(query.city))
  if (query.salaryFrom !== undefined) params.set('salaryFrom', String(query.salaryFrom))
  // API розуміє лише `remote=1`; `remote=true` ігнорується
  if (query.remote) params.set('remote', '1')
  if (query.page !== undefined && query.page > 1) params.set('page', String(query.page))
  return params.toString()
}

export function getVacancies(query: VacanciesQuery, signal?: AbortSignal): Promise<VacanciesPage> {
  const search = buildVacanciesSearch(query)
  return request(`/vacancies${search ? `?${search}` : ''}`, vacanciesPageSchema, { signal })
}

export function getVacancy(id: number, signal?: AbortSignal): Promise<Vacancy> {
  return request(`/vacancies/${id}`, vacancySchema, { signal })
}

export function getCities(signal?: AbortSignal): Promise<City[]> {
  return request('/cities', citiesSchema, { signal })
}

/** Ідемпотентно: повторне збереження теж 204. */
export function addFavorite(id: number): Promise<void> {
  return requestNoContent(`/favorites/${id}`, { method: 'POST' })
}

/** Ідемпотентно: видалення незбереженої теж 204. */
export function removeFavorite(id: number): Promise<void> {
  return requestNoContent(`/favorites/${id}`, { method: 'DELETE' })
}
