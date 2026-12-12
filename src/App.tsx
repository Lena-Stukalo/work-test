import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Loader } from './components/Loader'
import { useScrollToTop } from './hooks/useScrollToTop'
import { VacanciesPage } from './pages/VacanciesPage'

/*
 * Головна сторінка (список) — в основному бандлі: її відкривають першою.
 * Решта сторінок — окремими чанками, вантажаться при переході (менший перший JS).
 */
const VacancyDetailsPage = lazy(() =>
  import('./pages/VacancyDetailsPage').then((m) => ({ default: m.VacancyDetailsPage })),
)
const FavoritesPage = lazy(() =>
  import('./pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

// Кітчен-синк базових компонентів: лише в dev, у продакшн-збірку не потрапляє
const UiKitPage = import.meta.env.DEV ? lazy(() => import('./pages/UiKitPage')) : null

export function App() {
  const { pathname } = useLocation()
  useScrollToTop(pathname)

  return (
    <Suspense fallback={<Loader size="lg" block label="Завантаження сторінки…" />}>
      <Routes>
        <Route path="/" element={<VacanciesPage />} />
        <Route path="/vacancies/:id" element={<VacancyDetailsPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        {UiKitPage && <Route path="/__ui" element={<UiKitPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
