import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { makeVacancy } from '@/mocks/fixtures'
import { mockVacanciesApi } from '@tests/utils/mockApi'
import { renderWithProviders } from '@tests/utils/render'

const kyiv = { id: 1, name: 'Київ' }
const lviv = { id: 2, name: 'Львів' }

const db = [
  makeVacancy({
    id: 1,
    title: 'Frontend-розробник',
    company: { name: 'ТехноСвіт', logo: null },
    city: kyiv,
    remote: true,
    salary: { from: 40000, to: 60000 },
  }),
  makeVacancy({
    id: 2,
    title: 'Backend-розробник',
    company: { name: 'Фінхаб', logo: null },
    city: lviv,
    remote: false,
    salary: { from: 50000, to: 70000 },
  }),
  makeVacancy({
    id: 3,
    title: 'Кухар',
    company: { name: 'Смачна Пекарня', logo: null },
    city: kyiv,
    remote: false,
    salary: { from: 15000, to: 20000 },
  }),
  makeVacancy({
    id: 4,
    title: 'Дизайнер',
    company: { name: 'Студія Піксель', logo: null },
    city: null,
    remote: true,
    salary: null,
  }),
]

const titles = () =>
  screen.queryAllByRole('article').map((card) => within(card).getByRole('heading').textContent)

const form = () => screen.getByRole('search', { name: 'Пошук вакансій' })
const lastListRequest = (calls: string[]) =>
  calls.filter((c) => c.startsWith('GET ?') || c === 'GET ').at(-1)

async function renderPage(route = '/') {
  const api = mockVacanciesApi(db)
  const user = userEvent.setup()
  renderWithProviders(<App />, { route })
  await screen.findByRole('heading', { level: 1, name: /^Знайдено/ })
  return { ...api, user }
}

describe('VacanciesPage — пошук і фільтри', () => {
  it('шукає за назвою та компанією без урахування регістру', async () => {
    const { user } = await renderPage()

    await user.type(
      within(form()).getByRole('searchbox', { name: 'Посада або компанія' }),
      'РОЗРОБНИК',
    )
    await user.click(within(form()).getByRole('button', { name: 'Знайти' }))

    await waitFor(() => expect(titles()).toEqual(['Frontend-розробник', 'Backend-розробник']))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Знайдено 2 вакансії')

    await user.clear(within(form()).getByRole('searchbox'))
    await user.type(within(form()).getByRole('searchbox'), 'піксель{Enter}') // Enter теж шукає
    await waitFor(() => expect(titles()).toEqual(['Дизайнер']))
  })

  it('фільтрує за містом, зарплатою та віддаленістю й надсилає їх в API', async () => {
    const { user, calls } = await renderPage()
    await waitFor(() =>
      expect(within(form()).getByRole('combobox', { name: 'Місто' })).toBeEnabled(),
    )

    await user.selectOptions(within(form()).getByRole('combobox', { name: 'Місто' }), 'Київ')
    await user.type(within(form()).getByRole('textbox', { name: 'Зарплата від, грн' }), '30000')
    await user.click(within(form()).getByRole('checkbox', { name: 'Віддалено' }))
    await user.click(within(form()).getByRole('button', { name: 'Знайти' }))

    await waitFor(() => expect(titles()).toEqual(['Frontend-розробник']))
    expect(lastListRequest(calls)).toBe('GET ?city=1&salaryFrom=30000&remote=1')
  })

  it('не відправляє запит із некоректною зарплатою й показує помилку біля поля', async () => {
    const { user, calls } = await renderPage()
    const requestsBefore = calls.length
    const salary = within(form()).getByRole('textbox', { name: 'Зарплата від, грн' })

    await user.type(salary, '20к')
    await user.click(within(form()).getByRole('button', { name: 'Знайти' }))

    expect(salary).toHaveAttribute('aria-invalid', 'true')
    expect(salary).toHaveAccessibleDescription('Вкажіть суму цілим числом, лише цифри')
    expect(salary).toHaveFocus() // фокус на першому полі з помилкою
    expect(calls).toHaveLength(requestsBefore)

    // Після виправлення помилка зникає на льоту, пробіли між тисячами дозволені
    await user.clear(salary)
    await user.type(salary, '20 000')
    expect(salary).not.toHaveAttribute('aria-invalid')
    await user.click(within(form()).getByRole('button', { name: 'Знайти' }))
    await waitFor(() => expect(lastListRequest(calls)).toBe('GET ?salaryFrom=20000'))
  })

  it('показує лоадер на «Знайти», поки вантажаться результати', async () => {
    const { user, options } = await renderPage()
    expect(within(form()).getByRole('button', { name: 'Знайти' })).not.toHaveAttribute('aria-busy')
    options.listDelay = 300 // повільна відповідь, щоб застати стан завантаження

    await user.type(within(form()).getByRole('searchbox'), 'кухар{Enter}')

    await waitFor(() =>
      expect(within(form()).getByRole('button', { name: 'Знайти' })).toHaveAttribute(
        'aria-busy',
        'true',
      ),
    )
    expect(within(form()).getByRole('button', { name: 'Знайти' })).toBeDisabled()
    await waitFor(() => expect(titles()).toEqual(['Кухар']))
    expect(within(form()).getByRole('button', { name: 'Знайти' })).not.toHaveAttribute('aria-busy')
  })

  it('заповнює форму з URL і скидає сторінку на першу після нового пошуку', async () => {
    const { user, calls } = await renderPage('/?q=розробник&city=1&remote=1&page=1')

    expect(within(form()).getByRole('searchbox')).toHaveValue('розробник')
    await waitFor(() => expect(within(form()).getByRole('combobox')).toHaveValue('1'))
    expect(within(form()).getByRole('checkbox', { name: 'Віддалено' })).toBeChecked()
    expect(titles()).toEqual(['Frontend-розробник'])

    await user.click(within(form()).getByRole('checkbox', { name: 'Віддалено' }))
    await user.click(within(form()).getByRole('button', { name: 'Знайти' }))
    await waitFor(() =>
      expect(lastListRequest(calls)).toBe(
        'GET ?q=%D1%80%D0%BE%D0%B7%D1%80%D0%BE%D0%B1%D0%BD%D0%B8%D0%BA&city=1',
      ),
    )
  })

  it('порожній результат пропонує скинути фільтри', async () => {
    const { user } = await renderPage('/?q=космонавт')

    expect(await screen.findByText('Вакансій не знайдено')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Скинути фільтри' }))

    await waitFor(() => expect(titles()).toHaveLength(4))
    expect(within(form()).getByRole('searchbox')).toHaveValue('')
  })

  it('невідоме місто з URL показує помилку фільтрів біля поля', async () => {
    mockVacanciesApi(db)
    renderWithProviders(<App />, { route: '/?city=99' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося застосувати фільтри')
    expect(screen.getByRole('combobox', { name: 'Місто' })).toHaveAccessibleDescription(
      'Невідоме місто',
    )
    expect(screen.getByRole('button', { name: 'Скинути фільтри' })).toBeInTheDocument()
  })

  it('некоректні значення з URL не потрапляють у запит', async () => {
    const { calls } = await renderPage('/?city=abc&salaryFrom=-5&remote=true')
    expect(lastListRequest(calls)).toBe('GET ')
  })
})
