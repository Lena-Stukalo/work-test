import type { VacanciesQuery } from './types'

/**
 * Формат параметрів списку вакансій — один для адреси сторінки й для API:
 * `?q=…&city=1&salaryFrom=20000&remote=1&page=2`. Тому достатньо двох функцій:
 *
 *   parseVacanciesQuery — рядок → канонічний запит (з валідацією);
 *   toSearchParams      — запит → рядок (адреса сторінки, запит до API, ключ кешу).
 *
 * Канонічний запит містить лише змістовні поля: без порожнього пошуку, `remote: false`, `page: 1`.
 * Тож «  react » і «react», `/` і `/?page=1` — той самий запит і той самий запис у кеші.
 */

/** Значення фільтрів — запит без номера сторінки. (Компонент форми — VacancyFilters.) */
export type VacancyFilterValues = Omit<VacanciesQuery, 'page'>

/** Ліміти полів: довший пошук чи зарплата — помилка введення, а не запит. */
export const MAX_QUERY_LENGTH = 100
export const MAX_SALARY_DIGITS = 7

const POSITIVE_INT = /^[1-9]\d*$/
/** Ціле ≥ 0, до MAX_SALARY_DIGITS цифр. Будується один раз — з тієї самої константи, що й повідомлення форми. */
const SALARY = new RegExp(`^\\d{1,${MAX_SALARY_DIGITS}}$`)

const positiveInt = (value: string | null) =>
  value !== null && POSITIVE_INT.test(value) ? Number(value) : undefined

/**
 * Рядок → канонічний запит. Некоректні значення (ручна правка адреси) відкидаються,
 * а не йдуть в API, де дали б 422: `city=abc`, `salaryFrom=-1`, `remote=true`, `page=0`.
 */
export function parseVacanciesQuery(params: URLSearchParams): VacanciesQuery {
  const q = (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH)
  const city = positiveInt(params.get('city'))
  const salary = params.get('salaryFrom')
  const salaryFrom = salary !== null && SALARY.test(salary) ? Number(salary) : undefined
  const page = positiveInt(params.get('page'))

  const query: VacanciesQuery = {}
  if (q) query.q = q
  if (city !== undefined) query.city = city
  if (salaryFrom !== undefined) query.salaryFrom = salaryFrom
  // API розуміє лише `remote=1`
  if (params.get('remote') === '1') query.remote = true
  if (page !== undefined && page > 1) query.page = page
  return query
}

/** Запит → параметри у фіксованому порядку. Порожні й типові значення не пишуться. */
export function toSearchParams(query: VacanciesQuery): URLSearchParams {
  const params = new URLSearchParams()
  // API шукає за точним рядком: «  » дає 0 результатів, тож пробіли обрізаємо
  const q = query.q?.trim()
  if (q) params.set('q', q)
  if (query.city !== undefined) params.set('city', String(query.city))
  if (query.salaryFrom !== undefined) params.set('salaryFrom', String(query.salaryFrom))
  if (query.remote) params.set('remote', '1')
  if (query.page !== undefined && query.page > 1) params.set('page', String(query.page))
  return params
}

/** Чи задано хоч один фільтр (сторінка не рахується). */
export function hasActiveFilters(query: VacanciesQuery): boolean {
  return toSearchParams({ ...query, page: undefined }).size > 0
}
