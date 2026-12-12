import { screen } from '@testing-library/react'
import { makeVacancy } from '@/mocks/fixtures'
import { renderWithProviders } from '@tests/utils/render'
import { VacancyCard } from '@/components/vacancy/VacancyCard'

describe('VacancyCard', () => {
  it('показує дані вакансії та посилання на деталі', () => {
    renderWithProviders(
      <VacancyCard
        vacancy={makeVacancy({ id: 42, title: 'Кухар', isHot: true, salary: { from: 28000 } })}
      />,
    )
    expect(screen.getByRole('link', { name: 'Кухар' })).toHaveAttribute('href', '/vacancies/42')
    expect(screen.getByText('Київ · Віддалено')).toBeInTheDocument()
    expect(screen.getByText('від 28 000 грн')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Навички' })).toHaveTextContent('HTMLCSSJavaScript')
    expect(screen.getByText('2 години тому').tagName).toBe('TIME')
  })

  it('позначає закриту вакансію', () => {
    renderWithProviders(<VacancyCard vacancy={makeVacancy({ isClosed: true, salary: null })} />)
    expect(screen.getAllByText('Вакансію закрито').length).toBeGreaterThan(0)
    expect(screen.queryByText(/грн/)).not.toBeInTheDocument()
  })
})
