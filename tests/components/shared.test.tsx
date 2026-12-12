import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@tests/utils/render'

import { QueryErrorState } from '@/components/ui'
import { VacancyBadges } from '@/components/vacancy/VacancyBadges'

describe('QueryErrorState', () => {
  it('оголошується як помилка й викликає повтор', async () => {
    const onRetry = vi.fn()
    renderWithProviders(
      <QueryErrorState title="Не вдалося завантажити" onRetry={onRetry} isRetrying={false} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося завантажити')
    await userEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('під час повтору — той самий текст кнопки з лоадером', () => {
    renderWithProviders(<QueryErrorState title="Помилка" onRetry={() => {}} isRetrying />)
    const button = screen.getByRole('button', { name: 'Спробувати ще раз' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})

describe('VacancyBadges', () => {
  it('нічого не рендерить без бейджів', () => {
    renderWithProviders(<VacancyBadges isHot={false} isClosed={false} />)
    expect(screen.queryByText('Гаряча')).not.toBeInTheDocument()
    expect(screen.queryByText('Вакансію закрито')).not.toBeInTheDocument()
  })

  it('показує обидва бейджі', () => {
    renderWithProviders(<VacancyBadges isHot isClosed size="lg" />)
    expect(screen.getByText('Гаряча')).toBeInTheDocument()
    expect(screen.getByText('Вакансію закрито')).toBeInTheDocument()
  })
})
