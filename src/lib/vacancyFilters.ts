import type { VacanciesQuery } from '@/api/types'

/**
 * Фільтри списку вакансій. Джерело правди — URL (`?q=…&city=…&salaryFrom=…&remote=1`):
 * пошуком можна поділитися, «Назад» повертає попередній пошук, оновлення сторінки його зберігає.
 */
export type VacancyFilters = {
  /** Пошук за назвою вакансії та компанії. */
  q: string
  city: number | null
  /** Зарплата від, грн. */
  salaryFrom: number | null
  remote: boolean
}

export const emptyFilters: VacancyFilters = { q: '', city: null, salaryFrom: null, remote: false }

/** Ліміти полів: довший пошук чи зарплата — помилка введення, а не запит. */
export const MAX_QUERY_LENGTH = 100
export const MAX_SALARY_DIGITS = 7

function parsePositiveInt(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value)) return null
  const n = Number(value)
  return n > 0 ? n : null
}

/**
 * Фільтри з URL. Некоректні значення (ручна правка адреси) відкидаються, а не йдуть в API,
 * де дали б 422: `city=abc`, `salaryFrom=-1`, `remote=true`.
 */
export function parseFilters(params: URLSearchParams): VacancyFilters {
  const salary = params.get('salaryFrom')
  return {
    q: (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH),
    city: parsePositiveInt(params.get('city')),
    salaryFrom:
      salary !== null && new RegExp(`^\\d{1,${MAX_SALARY_DIGITS}}$`).test(salary)
        ? Number(salary)
        : null,
    remote: params.get('remote') === '1',
  }
}

/** URL-параметри з фільтрів. Порожні не пишемо; `page` не пишемо — нові фільтри = перша сторінка. */
export function filtersToSearchParams(filters: VacancyFilters): URLSearchParams {
  const params = new URLSearchParams()
  const q = filters.q.trim()
  if (q) params.set('q', q)
  if (filters.city !== null) params.set('city', String(filters.city))
  if (filters.salaryFrom !== null) params.set('salaryFrom', String(filters.salaryFrom))
  if (filters.remote) params.set('remote', '1')
  return params
}

/** Параметри запиту до API (без сторінки). */
export function toVacanciesQuery(filters: VacancyFilters): VacanciesQuery {
  return {
    ...(filters.q ? { q: filters.q } : {}),
    ...(filters.city !== null ? { city: filters.city } : {}),
    ...(filters.salaryFrom !== null ? { salaryFrom: filters.salaryFrom } : {}),
    ...(filters.remote ? { remote: true } : {}),
  }
}

export function hasActiveFilters(filters: VacancyFilters): boolean {
  return filtersToSearchParams(filters).size > 0
}
