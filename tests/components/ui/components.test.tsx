import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@tests/utils/render'

import { Icon } from '@/components/Icon'
import { Checkbox } from '@/components/ui/Checkbox'
import { CompanyLogo } from '@/components/ui/CompanyLogo'
import { FavoriteButton } from '@/components/ui/FavoriteButton'
import { FavoriteToggle } from '@/components/ui/FavoriteToggle'
import { Heading } from '@/components/ui/Heading'
import { Pagination } from '@/components/ui/Pagination'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'

describe('Heading', () => {
  it('рівень і вигляд незалежні', () => {
    renderWithProviders(
      <Heading level={2} variant="heading-xl">
        Заголовок
      </Heading>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Заголовок' })).toBeInTheDocument()
  })
})

describe('TextField', () => {
  it('має доступний підпис і пов’язану помилку', () => {
    renderWithProviders(
      <TextField label="Зарплата від" icon={<Icon name="search" />} error="Вкажіть ціле число" />,
    )
    const input = screen.getByRole('textbox', { name: 'Зарплата від' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Вкажіть ціле число')
  })
})

describe('Select', () => {
  it('нативний select із підписом', async () => {
    renderWithProviders(
      <Select label="Місто" defaultValue="">
        <option value="">Усі міста</option>
        <option value="1">Київ</option>
      </Select>,
    )
    const select = screen.getByRole('combobox', { name: 'Місто' })
    await userEvent.selectOptions(select, '1')
    expect(select).toHaveValue('1')
  })
})

describe('Checkbox', () => {
  it('перемикається кліком по підпису', async () => {
    renderWithProviders(<Checkbox>Віддалено</Checkbox>)
    const checkbox = screen.getByRole('checkbox', { name: 'Віддалено' })
    await userEvent.click(screen.getByText('Віддалено'))
    expect(checkbox).toBeChecked()
  })
})

describe('FavoriteButton', () => {
  it('описує дію й стан для скрінрідера', () => {
    const { rerender } = renderWithProviders(<FavoriteButton active={false} vacancyTitle="Кухар" />)
    expect(screen.getByRole('button', { name: 'Зберегти «Кухар»' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    rerender(<FavoriteButton active vacancyTitle="Кухар" />)
    expect(screen.getByRole('button', { name: 'Прибрати «Кухар» зі збережених' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('FavoriteToggle', () => {
  it('показує «Зберегти» / «Збережено»', () => {
    const { rerender } = renderWithProviders(<FavoriteToggle active={false} />)
    expect(screen.getByRole('button', { name: 'Зберегти' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    rerender(<FavoriteToggle active />)
    expect(screen.getByRole('button', { name: 'Збережено' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('CompanyLogo', () => {
  it('без картинки показує першу літеру назви', () => {
    const { container } = renderWithProviders(<CompanyLogo name="студія Піксель" src={null} />)
    expect(container.firstElementChild).toHaveTextContent(/^С$/)
    expect(container.querySelector('img')).toBeNull()
  })

  it('показує картинку, а якщо вона не завантажилась — першу літеру', () => {
    const { container } = renderWithProviders(
      <CompanyLogo name="Фінхаб" src="https://example.test/logo.svg" />,
    )
    const img = container.querySelector('img')!
    expect(img).toHaveAttribute('src', 'https://example.test/logo.svg')
    expect(container.firstElementChild).not.toHaveTextContent('Ф')

    fireEvent.error(img)

    expect(container.querySelector('img')).toBeNull()
    expect(container.firstElementChild).toHaveTextContent(/^Ф$/)
  })

  it('пробує нову адресу, якщо src змінився після помилки', () => {
    const { container, rerender } = renderWithProviders(
      <CompanyLogo name="Фінхаб" src="https://example.test/broken.svg" />,
    )
    fireEvent.error(container.querySelector('img')!)
    rerender(<CompanyLogo name="Фінхаб" src="https://example.test/ok.svg" />)
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://example.test/ok.svg')
  })
})

describe('Pagination', () => {
  const href = (p: number) => `/?page=${p}`

  it('позначає поточну сторінку й вимикає стрілку на краю', () => {
    renderWithProviders(<Pagination page={1} pages={4} getHref={href} />)
    expect(screen.getByRole('link', { name: 'Сторінка 1' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Сторінка 3' })).toHaveAttribute('href', '/?page=3')
    expect(screen.queryByRole('link', { name: 'Попередня сторінка' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Наступна сторінка' })).toHaveAttribute(
      'href',
      '/?page=2',
    )
  })

  it('нічого не рендерить для однієї сторінки', () => {
    const { container } = renderWithProviders(<Pagination page={1} pages={1} getHref={href} />)
    expect(container.querySelector('nav')).toBeNull()
  })
})
