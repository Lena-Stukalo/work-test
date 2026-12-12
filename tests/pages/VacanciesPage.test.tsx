import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { makeVacancy } from '@/mocks/fixtures'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { renderWithProviders } from '@tests/utils/render'

const seed = (count: number) =>
  Array.from({ length: count }, (_, i) =>
    makeVacancy({ id: 1000 + i, title: `Вакансія ${1000 + i}` }),
  )

const titles = () =>
  screen.queryAllByRole('article').map((card) => within(card).getByRole('heading').textContent)

describe('VacanciesPage', () => {
  it('завантажує першу сторінку й показує кількість', async () => {
    mockVacanciesApi(seed(25))
    renderWithProviders(<App />, { route: '/' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Знайдено 25 вакансій' }),
    ).toBeInTheDocument()
    expect(titles()).toHaveLength(10)
    expect(titles()[0]).toBe('Вакансія 1000')
    expect(screen.getByRole('link', { name: 'Сторінка 1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Збережені вакансії' })).toHaveAttribute(
      'href',
      '/favorites',
    )
  })

  it('погоджує слово з числом', async () => {
    mockVacanciesApi(seed(1))
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByRole('heading', { name: 'Знайдено 1 вакансію' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Сторінки' })).not.toBeInTheDocument()
  })

  it('переходить на іншу сторінку через пагінацію', async () => {
    mockVacanciesApi(seed(25))
    renderWithProviders(<App />, { route: '/' })
    await waitFor(() => expect(titles()).toHaveLength(10))

    await userEvent.click(screen.getByRole('link', { name: 'Сторінка 3' }))

    await waitFor(() =>
      expect(titles()).toEqual([
        'Вакансія 1020',
        'Вакансія 1021',
        'Вакансія 1022',
        'Вакансія 1023',
        'Вакансія 1024',
      ]),
    )
    expect(screen.getByRole('link', { name: 'Сторінка 3' })).toHaveAttribute('aria-current', 'page')
  })

  it('відкриває сторінку з URL і виправляє неіснуючу', async () => {
    mockVacanciesApi(seed(25))
    renderWithProviders(<App />, { route: '/?page=99' })
    await waitFor(() => expect(titles()[0]).toBe('Вакансія 1020'))
    expect(screen.getByRole('link', { name: 'Сторінка 3' })).toHaveAttribute('aria-current', 'page')
  })

  it('показує порожній стан', async () => {
    mockVacanciesApi([])
    renderWithProviders(<App />, { route: '/' })
    expect(await screen.findByText('Вакансій не знайдено')).toBeInTheDocument()
  })

  it('показує помилку з повтором', async () => {
    const api = mockVacanciesApi(seed(3), { failList: true })
    renderWithProviders(<App />, { route: '/' })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити вакансії')

    api.options.failList = false
    await userEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще раз' }))
    expect(await screen.findByRole('heading', { name: 'Знайдено 3 вакансії' })).toBeInTheDocument()
  })
})
