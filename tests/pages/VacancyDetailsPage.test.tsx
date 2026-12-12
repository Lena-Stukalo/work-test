import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { makeVacancy } from '@/mocks/fixtures'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { renderWithProviders } from '@tests/utils/render'

const vacancy = makeVacancy({
  id: 1001,
  title: 'Frontend-розробник (Junior)',
  company: { name: 'Студія Піксель', logo: null },
  salary: { from: 25000, to: 35000 },
  isHot: true,
  tags: ['React', 'TypeScript'],
  description: 'Перший абзац.\nДругий абзац.',
  publishedAt: new Date(2026, 10, 28, 12).toISOString(),
})

describe('VacancyDetailsPage', () => {
  it('завантажує вакансію за id з URL і показує всі блоки', async () => {
    const { calls } = mockVacanciesApi([vacancy])
    renderWithProviders(<App />, { route: '/vacancies/1001' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Frontend-розробник (Junior)' }),
    ).toBeInTheDocument()
    expect(calls).toContain('GET /vacancies/1001')

    const facts = screen.getByText('Зарплата').closest('dl')!
    expect(within(facts).getByText('Київ · Віддалено')).toBeInTheDocument()
    expect(within(facts).getByText('25 000 – 35 000 грн')).toBeInTheDocument()
    expect(within(facts).getByText('28 листопада 2026')).toBeInTheDocument()
    expect(screen.getByText('Гаряча')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Навички' })).toHaveTextContent('ReactTypeScript')
    expect(screen.getByText('Перший абзац.')).toBeInTheDocument()
    expect(screen.getByText('Другий абзац.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/')
  })

  it('з картки списку відкривається без окремого запиту й повертає на ту саму сторінку', async () => {
    const all = Array.from({ length: 25 }, (_, i) =>
      makeVacancy({ id: 2000 + i, title: `Вакансія ${2000 + i}` }),
    )
    const { calls } = mockVacanciesApi(all)
    renderWithProviders(<App />, { route: '/?page=2' })

    await userEvent.click(await screen.findByRole('link', { name: 'Вакансія 2012' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Вакансія 2012' })).toBeInTheDocument()
    expect(calls).not.toContain('GET /vacancies/2012')
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute(
      'href',
      '/?page=2',
    )
  })

  it('зберігає вакансію кнопкою «Зберегти»', async () => {
    const { db, calls } = mockVacanciesApi([vacancy])
    renderWithProviders(<App />, { route: '/vacancies/1001' })

    await userEvent.click(await screen.findByRole('button', { name: 'Зберегти' }))

    expect(screen.getByRole('button', { name: 'Збережено' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await waitFor(() => expect(calls).toContain('POST 1001'))
    await waitFor(() => expect(db[0]!.isFavorite).toBe(true))
  })

  it('показує «не знайдено» для 404 без повторних запитів', async () => {
    const { calls } = mockVacanciesApi([vacancy])
    renderWithProviders(<App />, { route: '/vacancies/999' })

    expect(await screen.findByText('Вакансію не знайдено')).toBeInTheDocument()
    expect(calls.filter((c) => c === 'GET /vacancies/999')).toHaveLength(1)
  })

  it('не робить запиту для некоректного id', async () => {
    const { calls } = mockVacanciesApi([vacancy])
    renderWithProviders(<App />, { route: '/vacancies/abc' })

    expect(screen.getByText('Вакансію не знайдено')).toBeInTheDocument()
    await new Promise((r) => setTimeout(r, 30))
    expect(calls).toHaveLength(0)
  })

  it('показує «Не вказано», якщо немає міста чи зарплати', async () => {
    mockVacanciesApi([makeVacancy({ id: 5, city: null, remote: false, salary: null })])
    renderWithProviders(<App />, { route: '/vacancies/5' })
    expect(await screen.findAllByText('Не вказано')).toHaveLength(2)
  })
})
