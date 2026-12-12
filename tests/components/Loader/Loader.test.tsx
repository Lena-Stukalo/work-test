import { screen } from '@testing-library/react'
import { Button } from '@/components/ui'
import { renderWithProviders } from '@tests/utils/render'
import { Loader } from '@/components/Loader/Loader'

describe('Loader', () => {
  it('з підписом оголошується як статус', () => {
    renderWithProviders(<Loader label="Завантаження вакансій…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження вакансій…')
  })

  it('без підпису декоративний', () => {
    renderWithProviders(<Loader />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('Button isLoading', () => {
  it('вимикає кнопку й позначає зайнятою', () => {
    renderWithProviders(<Button isLoading>Знайти</Button>)
    const button = screen.getByRole('button', { name: 'Знайти' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })
})
