import { z } from 'zod'

import {
  MAX_QUERY_LENGTH,
  MAX_SALARY_DIGITS,
  parseVacanciesQuery,
  type VacancyFilterValues,
} from '@/api/vacanciesQuery'

/** Значення полів форми: те, що реально лежить в input/select/checkbox. */
export type FiltersFormValues = {
  q: string
  /** '' — «Усі міста», інакше id міста. */
  city: string
  /** Як ввів користувач: можна з пробілами («20 000»). */
  salaryFrom: string
  remote: boolean
}

export function toFormValues(filters: VacancyFilterValues): FiltersFormValues {
  return {
    q: filters.q ?? '',
    city: filters.city === undefined ? '' : String(filters.city),
    salaryFrom: filters.salaryFrom === undefined ? '' : String(filters.salaryFrom),
    remote: filters.remote ?? false,
  }
}

/**
 * Схема валідації форми фільтрів. Перевіряє те саме, що й API (там 422), але до запиту,
 * і одразу перетворює рядки полів на `VacancyFilterValues`.
 *
 * @param cityIds id міст зі списку; поки список не завантажено — місто не перевіряємо.
 */
export function createFiltersSchema(cityIds?: readonly number[]) {
  return (
    z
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
      // Поля → фільтри тим самим парсером, що й адреса сторінки: правила в одному місці
      .transform((values): VacancyFilterValues =>
        parseVacanciesQuery(
          new URLSearchParams({
            q: values.q,
            city: values.city,
            salaryFrom: values.salaryFrom,
            ...(values.remote ? { remote: '1' } : {}),
          }),
        ),
      )
  )
}
