import { z } from 'zod'
import { MAX_QUERY_LENGTH, MAX_SALARY_DIGITS, type VacancyFilters } from './vacancyFilters'

/** Значення полів форми: те, що реально лежить в input/select/checkbox. */
export type FiltersFormValues = {
  q: string
  /** '' — «Усі міста», інакше id міста. */
  city: string
  /** Як ввів користувач: можна з пробілами («20 000»). */
  salaryFrom: string
  remote: boolean
}

export function toFormValues(filters: VacancyFilters): FiltersFormValues {
  return {
    q: filters.q,
    city: filters.city === null ? '' : String(filters.city),
    salaryFrom: filters.salaryFrom === null ? '' : String(filters.salaryFrom),
    remote: filters.remote,
  }
}

/**
 * Схема валідації форми фільтрів. Перевіряє те саме, що й API (там 422), але до запиту,
 * і одразу перетворює рядки полів на `VacancyFilters`.
 *
 * @param cityIds id міст зі списку; поки список не завантажено — місто не перевіряємо.
 */
export function createFiltersSchema(cityIds?: readonly number[]) {
  return z
    .object({
      q: z.string().trim().max(MAX_QUERY_LENGTH, `Не більше ${MAX_QUERY_LENGTH} символів`),
      city: z
        .string()
        .refine(
          (value) => value === '' || cityIds === undefined || cityIds.includes(Number(value)),
          {
            message: 'Оберіть місто зі списку',
          },
        ),
      salaryFrom: z
        .string()
        // Пробіли між тисячами дозволені: «20 000» → «20000»
        .transform((value) => value.replace(/\s/g, ''))
        .pipe(
          z
            .string()
            .regex(/^\d*$/, 'Вкажіть суму цілим числом, лише цифри')
            .max(MAX_SALARY_DIGITS, `Не більше ${MAX_SALARY_DIGITS} цифр`),
        ),
      remote: z.boolean(),
    })
    .transform((values): VacancyFilters => ({
      q: values.q,
      city: values.city === '' ? null : Number(values.city),
      salaryFrom: values.salaryFrom === '' ? null : Number(values.salaryFrom),
      remote: values.remote,
    }))
}
