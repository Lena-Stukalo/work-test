import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@tests/utils/render'
import { useState } from 'react'

import { ErrorModal } from '@/modals/ErrorModal'
import { type ShowErrorOptions, useErrorModal } from '@/modals/errorModalContext'

function Trigger(options: ShowErrorOptions) {
  const { showError } = useErrorModal()
  return <button onClick={() => showError(options)}>Помилка</button>
}

describe('ErrorModal', () => {
  it('закривається кнопкою, Esc і кліком по фону', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button onClick={() => setOpen(true)}>Відкрити</button>
          <ErrorModal open={open} onClose={() => setOpen(false)} title="Помилка" message="Текст" />
        </>
      )
    }
    renderWithProviders(<Harness />)
    const user = userEvent.setup()

    const dialog = screen.getByRole('alertdialog', { name: 'Помилка' })
    expect(dialog).toHaveAccessibleDescription('Текст')
    expect(
      within(dialog).queryByRole('button', { name: 'Спробувати ще раз' }),
    ).not.toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Закрити' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Відкрити', hidden: true }))
    dialog.dispatchEvent(new Event('cancel', { cancelable: true })) // Esc
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Відкрити', hidden: true }))
    await user.click(dialog) // клік по фону = клік по самому <dialog>
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })
})

describe('ErrorModalProvider / useErrorModal', () => {
  it('показує лоадер під час повтору й закривається після успіху', async () => {
    let finish!: () => void
    const onRetry = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    renderWithProviders(
      <Trigger title="Не вдалося зберегти" message="Сервер недоступний" onRetry={onRetry} />,
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Помилка' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Не вдалося зберегти' })
    await user.click(within(dialog).getByRole('button', { name: 'Спробувати ще раз' }))

    const busy = within(dialog).getByRole('button', { name: 'Повторюємо…' })
    expect(busy).toBeDisabled()
    expect(busy).toHaveAttribute('aria-busy', 'true')

    finish()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('лишається відкритою, якщо повтор не вдався', async () => {
    const onRetry = vi.fn().mockRejectedValue(new Error('ще раз ні'))
    renderWithProviders(
      <Trigger title="Не вдалося зберегти" message="Сервер недоступний" onRetry={onRetry} />,
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'Помилка' }))
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }))

    expect(await screen.findByRole('button', { name: 'Спробувати ще раз' })).toBeEnabled()
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('успіх повтору старої помилки не закриває нову, що прийшла під час повтору', async () => {
    let finishA!: () => void
    const retryA = () => new Promise<void>((resolve) => (finishA = resolve))

    function TwoErrors() {
      const { showError } = useErrorModal()
      return (
        <>
          <button onClick={() => showError({ title: 'Помилка A', message: 'a', onRetry: retryA })}>
            A
          </button>
          <button
            onClick={() =>
              showError({ title: 'Помилка B', message: 'b', onRetry: () => Promise.resolve() })
            }
          >
            B
          </button>
        </>
      )
    }
    renderWithProviders(<TwoErrors />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: 'A' }))
    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' })) // повтор A триває
    // Нова помилка B (кнопка під модалкою недоступна для кліку — викликаємо напряму)
    act(() => screen.getByRole('button', { name: 'B', hidden: true }).click())

    expect(screen.getByRole('alertdialog', { name: 'Помилка B' })).toBeInTheDocument()
    // Лоадер належав повтору A — у B його немає
    expect(screen.getByRole('button', { name: 'Спробувати ще раз' })).toBeEnabled()

    finishA() // повтор A вдався
    await new Promise((r) => setTimeout(r, 20))
    expect(screen.getByRole('alertdialog', { name: 'Помилка B' })).toBeInTheDocument()
  })
})
