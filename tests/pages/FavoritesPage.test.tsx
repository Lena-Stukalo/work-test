import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { makeVacancy } from '@/mocks/fixtures'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { renderWithProviders } from '@tests/utils/render'

/**
 * 45 вакансій = 5 сторінок API по 10. Збережені розкладені по сторінках 1, 2, 3 і 5,
 * щоб перевірити поступове завантаження порціями по 2 сторінки.
 */
function seed(favoriteIds: number[], count = 45) {
  return Array.from({ length: count }, (_, i) =>
    makeVacancy({
      id: 1000 + i,
      title: `Вакансія ${1000 + i}`,
      isFavorite: favoriteIds.includes(1000 + i),
    }),
  )
}

const titles = () =>
  screen.queryAllByRole('article').map((card) => within(card).getByRole('heading').textContent)
const listRequests = (calls: string[]) => calls.filter((c) => c.startsWith('GET ?') || c === 'GET ')
const loadMoreButton = () => screen.queryByRole('button', { name: 'Завантажити більше' })

describe('FavoritesPage — поступове завантаження', () => {
  it('спершу переглядає лише 2 сторінки, далі — ще по 2 за кліком, поки не закінчаться', async () => {
    const { calls } = mockVacanciesApi(seed([1001, 1015, 1025, 1042]))
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })

    // Порція 1: сторінки 1–2
    await waitFor(() => expect(titles()).toEqual(['Вакансія 1001', 'Вакансія 1015']))
    // Сторінку 1 клієнт запитує без `page` (див. buildVacanciesSearch)
    expect(listRequests(calls).sort()).toEqual(['GET ', 'GET ?page=2'])
    expect(screen.getByText('Переглянуто 20 з 45 вакансій')).toBeInTheDocument()
    expect(screen.getByText('2 вакансії')).toBeInTheDocument()

    // Порція 2: сторінки 3–4
    await user.click(loadMoreButton()!)
    await waitFor(() =>
      expect(titles()).toEqual(['Вакансія 1001', 'Вакансія 1015', 'Вакансія 1025']),
    )
    expect(listRequests(calls).slice(2).sort()).toEqual(['GET ?page=3', 'GET ?page=4'])
    expect(screen.getByText('Переглянуто 40 з 45 вакансій')).toBeInTheDocument()

    // Порція 3: лише сторінка 5 — неіснуючу 6-ту не запитуємо
    await user.click(loadMoreButton()!)
    await waitFor(() => expect(titles()).toHaveLength(4))
    expect(listRequests(calls).slice(4)).toEqual(['GET ?page=5'])

    // Сторінки закінчились: кнопки й підпису про прогрес більше немає
    expect(loadMoreButton()).not.toBeInTheDocument()
    expect(screen.queryByText(/^Переглянуто/)).not.toBeInTheDocument()
    expect(screen.getByText('4 вакансії')).toBeInTheDocument()
  })

  it('показує лоадер на кнопці, поки вантажиться порція', async () => {
    const { options } = mockVacanciesApi(seed([1001]))
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })
    await waitFor(() => expect(titles()).toHaveLength(1))

    options.listDelay = 300
    await user.click(loadMoreButton()!)

    await waitFor(() => expect(loadMoreButton()).toHaveAttribute('aria-busy', 'true'))
    expect(loadMoreButton()).toBeDisabled()
    await waitFor(() => expect(loadMoreButton()).not.toHaveAttribute('aria-busy'))
  })

  it('якщо в першій порції збережених немає, пропонує шукати далі', async () => {
    mockVacanciesApi(seed([1025], 30))
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })

    expect(await screen.findByText('У переглянутих вакансіях збережених немає')).toBeInTheDocument()
    expect(screen.getByText(/Переглянуто 20 з 30 вакансій/)).toBeInTheDocument()

    await user.click(loadMoreButton()!)
    await waitFor(() => expect(titles()).toEqual(['Вакансія 1025']))
    expect(loadMoreButton()).not.toBeInTheDocument()
  })

  it('коли переглянуто все й збережених немає — «Тут поки порожньо»', async () => {
    mockVacanciesApi(seed([], 15))
    renderWithProviders(<App />, { route: '/favorites' })
    expect(await screen.findByText('Тут поки порожньо')).toBeInTheDocument()
    expect(loadMoreButton()).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Перейти до вакансій' })).toHaveAttribute('href', '/')
  })

  it('помилка наступної порції не прибирає вже показані вакансії', async () => {
    const { options } = mockVacanciesApi(seed([1001, 1025]))
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })
    await waitFor(() => expect(titles()).toEqual(['Вакансія 1001']))

    options.failList = true
    await user.click(loadMoreButton()!)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити наступні вакансії',
    )
    expect(titles()).toEqual(['Вакансія 1001'])

    options.failList = false
    await user.click(loadMoreButton()!)
    await waitFor(() => expect(titles()).toEqual(['Вакансія 1001', 'Вакансія 1025']))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('FavoritesPage — сердечко', () => {
  it('прибирає вакансію одразу й надсилає DELETE', async () => {
    const { db, calls } = mockVacanciesApi(seed([1001, 1012]))
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })
    await waitFor(() => expect(titles()).toHaveLength(2))

    await user.click(screen.getByRole('button', { name: 'Прибрати «Вакансія 1001» зі збережених' }))

    expect(titles()).toEqual(['Вакансія 1012']) // optimistic, ще до відповіді
    await waitFor(() => expect(calls).toContain('DELETE 1001'))
    await waitFor(() => expect(db.find((v) => v.id === 1001)?.isFavorite).toBe(false))
  })

  it('повертає вакансію й показує модалку помилки з повтором', async () => {
    const api = mockVacanciesApi(seed([1001]), { failFavorites: true })
    const user = userEvent.setup()
    renderWithProviders(<App />, { route: '/favorites' })
    await waitFor(() => expect(titles()).toHaveLength(1))

    await user.click(screen.getByRole('button', { name: /Прибрати «Вакансія 1001»/ }))

    const dialog = await screen.findByRole('alertdialog', {
      name: 'Не вдалося прибрати вакансію зі збережених',
    })
    await waitFor(() => expect(titles()).toEqual(['Вакансія 1001'])) // відкат

    api.options.failFavorites = false
    await user.click(within(dialog).getByRole('button', { name: 'Спробувати ще раз' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    await waitFor(() => expect(titles()).toHaveLength(0))
  })

  it('показує помилку першого завантаження з повтором', async () => {
    mockVacanciesApi(seed([1001]), { failList: true })
    renderWithProviders(<App />, { route: '/favorites' })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити збережені вакансії',
    )
    expect(screen.getByRole('button', { name: 'Спробувати ще раз' })).toBeEnabled()
  })
})
