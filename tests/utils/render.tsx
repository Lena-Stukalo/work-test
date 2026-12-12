import type { QueryClient } from '@tanstack/react-query'
import { render, renderHook, type RenderOptions } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router'

import { AppProviders } from '@/app/AppProviders'
import { createQueryClient } from '@/state/queryClient'

/** Клієнт із тими самими налаштуваннями, що й у застосунку, але без пауз між повторами. */
export function createTestQueryClient(): QueryClient {
  const client = createQueryClient()
  const defaults = client.getDefaultOptions()
  client.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retryDelay: 0 } })
  return client
}

type ProviderOptions = { route?: string; queryClient?: QueryClient }

function createWrapper({ route = '/', queryClient = createTestQueryClient() }: ProviderOptions) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <AppProviders queryClient={queryClient}>
        <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
      </AppProviders>
    )
  }
}

type Options = Omit<RenderOptions, 'wrapper'> & ProviderOptions

/** render() з React Query, модалками й роутером. */
export function renderWithProviders(
  ui: ReactElement,
  { route, queryClient, ...options }: Options = {},
) {
  return render(ui, { wrapper: createWrapper({ route, queryClient }), ...options })
}

/** renderHook() з тими самими провайдерами. */
export function renderHookWithProviders<Result, Props>(
  hook: (props: Props) => Result,
  options: ProviderOptions & { initialProps?: Props } = {},
) {
  const { initialProps, ...providerOptions } = options
  return renderHook(hook, { wrapper: createWrapper(providerOptions), initialProps })
}
