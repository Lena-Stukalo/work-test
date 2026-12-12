import '@fontsource-variable/inter/index.css'
import './styles/index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import { App } from './App'
import { AppProviders } from './app/AppProviders'
import { ConfigGuard } from './components/ConfigGuard'
import { ErrorBoundary } from './components/ErrorBoundary'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {/* Без адреси API — зрозуміле повідомлення на екрані, а не помилка в консолі */}
      <ConfigGuard>
        <AppProviders>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AppProviders>
      </ConfigGuard>
    </ErrorBoundary>
  </StrictMode>,
)
