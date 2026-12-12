import { useMutation, useQueryClient } from '@tanstack/react-query'

import { addFavorite, removeFavorite } from '@/api/client'
import type { Vacancy } from '@/api/types'
import { describeError } from '@/lib/errors'
import { useErrorModal } from '@/modals'
import { applyFavoriteToCache } from '@/state/favoritesCache'
import { vacancyKeys } from '@/state/queryKeys'

const favoriteMutationKey = ['favorite'] as const

type Variables = { vacancy: Vacancy; isFavorite: boolean }
type Context = { rollback: () => void }

/**
 * Зберегти / прибрати вакансію.
 *
 * - Optimistic update: сердечко змінюється одразу в усьому кеші (API відповідає до 1,4 с).
 * - Помилка: відкат + модалка з поясненням і кнопкою «Спробувати ще раз» (якщо повтор має сенс).
 * - Запити для однієї вакансії йдуть по черзі (`scope`), тож швидкі кліки
 *   «зберегти → прибрати» не переплутаються на сервері.
 * - Після останнього запиту в черзі кеш оновлюється з сервера.
 */
export function useToggleFavorite(vacancy: Vacancy) {
  const queryClient = useQueryClient()
  const { showError } = useErrorModal()

  const mutation = useMutation<void, Error, Variables, Context>({
    mutationKey: favoriteMutationKey,
    scope: { id: `favorite-${vacancy.id}` },
    mutationFn: ({ vacancy: v, isFavorite }) =>
      isFavorite ? addFavorite(v.id) : removeFavorite(v.id),
    onMutate: async ({ vacancy: v, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all })
      return { rollback: applyFavoriteToCache(queryClient, v, isFavorite) }
    },
    // Мутація не повторюється автоматично (retry за замовчуванням 0), і так і треба: збереження
    // не повторюємо мовчки — відкат і модалка з кнопкою «Спробувати ще раз», повтор — за згодою
    onError: (error, variables, context) => {
      context?.rollback()
      const { message, retryable } = describeError(error)
      showError({
        title: variables.isFavorite
          ? 'Не вдалося зберегти вакансію'
          : 'Не вдалося прибрати вакансію зі збережених',
        message,
        onRetry: retryable ? () => mutation.mutateAsync(variables) : undefined,
      })
    },
    onSettled: () => {
      // Поки йдуть інші кліки по сердечках, не перезавантажуємо: відповідь затерла б їхній стан
      if (queryClient.isMutating({ mutationKey: favoriteMutationKey }) === 1) {
        return queryClient.invalidateQueries({ queryKey: vacancyKeys.all })
      }
    },
  })

  return {
    isFavorite: vacancy.isFavorite,
    toggle: () => mutation.mutate({ vacancy, isFavorite: !vacancy.isFavorite }),
  }
}
