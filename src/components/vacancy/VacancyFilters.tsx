import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import type { City } from '@/api/types'
import { MAX_QUERY_LENGTH, type VacancyFilterValues } from '@/api/vacanciesQuery'
import { Icon } from '@/components/Icon'
import { Button, Checkbox, Select, TextField } from '@/components/ui'
import {
  createFiltersSchema,
  type FiltersFormValues,
  toFormValues,
} from '@/lib/vacancyFiltersSchema'

type FieldName = keyof FiltersFormValues

type VacancyFiltersProps = {
  /** Поточні фільтри з URL. Щоб підхопити зміну URL ззовні («Назад»), форму рендерять з key. */
  initial: VacancyFilterValues
  onSubmit: (filters: VacancyFilterValues) => void
  cities: City[] | undefined
  citiesLoading: boolean
  /** Пошук виконується: лоадер на «Знайти». */
  isSearching?: boolean
  /** Помилки валідації від API (422) — показуються, якщо в полі немає власної помилки. */
  serverErrors?: Partial<Record<FieldName, string>>
}

/**
 * Форма фільтрів за макетом (filter-form) на React Hook Form + zod:
 *   mobile — поля колонкою, «Віддалено», потім «Знайти» на всю ширину;
 *   md     — сітка 2 колонки: пошук на всю ширину, далі місто й зарплата, внизу дії;
 *   lg     — один рядок: пошук (гнучкий) · місто 200 · зарплата 200 · «Віддалено» · «Знайти».
 * Валідація — при «Знайти» / Enter, далі — на льоту в полі з помилкою (поведінка RHF за замовчуванням).
 * Невалідна форма не відправляє запит; фокус переходить на перше поле з помилкою.
 */
export function VacancyFilters({
  initial,
  onSubmit,
  cities,
  citiesLoading,
  isSearching = false,
  serverErrors = {},
}: VacancyFiltersProps) {
  // Перевіряти місто можна лише коли список уже є
  const cityIds = useMemo(() => cities?.map((c) => c.id), [cities])
  const schema = useMemo(() => createFiltersSchema(cityIds), [cityIds])

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FiltersFormValues, unknown, VacancyFilterValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(initial),
  })

  const errorOf = (name: FieldName) => errors[name]?.message ?? serverErrors[name]

  // Місто з URL, якого немає в списку (ще вантажиться або невідоме), — тимчасова опція,
  // щоб select показував реальне значення, а не мовчки «Усі міста»
  const city = useWatch({ control, name: 'city' })
  const cityMissing = city !== '' && !cities?.some((c) => String(c.id) === city)

  return (
    <form
      role="search"
      aria-label="Пошук вакансій"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:flex lg:flex-row lg:items-start"
    >
      <TextField
        label="Посада або компанія"
        type="search"
        placeholder="Посада або компанія"
        icon={<Icon name="search" />}
        maxLength={MAX_QUERY_LENGTH}
        enterKeyHint="search"
        autoComplete="off"
        error={errorOf('q')}
        className="md:col-span-2 lg:min-w-0 lg:flex-1"
        {...register('q')}
      />

      {/* Керований select: коли міста довантажуються, тимчасова опція зникає, і некерований
          select скинув би вибір на «Усі міста». Controller тримає значення в стані форми. */}
      <Controller
        control={control}
        name="city"
        render={({ field }) => (
          <Select
            label="Місто"
            disabled={citiesLoading && !cityMissing}
            error={errorOf('city')}
            className="lg:w-50 lg:flex-none"
            {...field}
          >
            <option value="">Усі міста</option>
            {cityMissing && (
              <option value={city}>{citiesLoading ? 'Завантаження…' : 'Невідоме місто'}</option>
            )}
            {cities?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      />

      <TextField
        label="Зарплата від, грн"
        placeholder="Зарплата від"
        inputMode="numeric"
        autoComplete="off"
        error={errorOf('salaryFrom')}
        className="lg:w-50 lg:flex-none"
        {...register('salaryFrom')}
      />

      <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-center md:justify-between lg:flex-none lg:justify-start">
        <Checkbox {...register('remote')}>Віддалено</Checkbox>
        <Button type="submit" isLoading={isSearching} className="w-full md:w-auto">
          Знайти
        </Button>
      </div>
    </form>
  )
}
