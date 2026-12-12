import '@fontsource-variable/inter/index.css'
import './styles/index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import { getBaseUrl } from './api/client'
import { App } from './App'
import { AppProviders } from './app/AppProviders'
import { ErrorBoundary } from './components/ErrorBoundary'

// Без адреси API застосунок не працює: падаємо одразу з читабельним повідомленням
// («Не задано VITE_API_BASE_URL…»), а не першим запитом десь у рендері
getBaseUrl()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AppProviders>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AppProviders>
    </ErrorBoundary>
  </StrictMode>,
)
