import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation
} from 'react-router-dom'
import { useEffect } from 'react'
import LoginPage from '@/presentation/pages/LoginPage'
import DesignSystemPage from '@/presentation/pages/DesignSystemPage'
import MesasPage from '@/presentation/features/mesas/MesasPage'
import MesaPage from '@/presentation/features/mesas/MesaPage'
import { cn } from '@/shared/utils/cn'

const DocumentationRoute = () => {
  useEffect(() => {
    window.location.replace(
      'https://github.com/adaejbr/app-template-restaurante-fed/blob/develop/Documenta%C3%A7%C3%A3o/Documenta%C3%A7%C3%A3o/DOCUMENTACAO.md'
    )
  }, [])

  return null
}

function AppContent() {
  const { pathname } = useLocation()
  const mesaFlow = /^\/mesas\/[^/]+/.test(pathname)
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-secondary-500 p-3 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <div className="min-h-screen bg-background text-text-primary">
        {!mesaFlow && (
          <header className="border-b border-background-tertiary bg-background-secondary">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-1.5 sm:px-6 lg:px-8">
              <Link
                to="/mesas"
                aria-label="ADA Restaurante — mapa de mesas"
                className="flex min-h-11 items-center gap-2.5 rounded-md focus-ring"
              >
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-primary-500 font-display text-lg font-bold text-background"
                >
                  a.
                </span>
                <span className="font-display text-body-sm font-semibold tracking-wide">
                  ADA{' '}
                  <span className="hidden font-sans font-normal text-text-muted sm:inline">
                    Restaurante
                  </span>
                </span>
              </Link>
              <nav aria-label="Navegação principal" className="flex gap-1">
                {[
                  { to: '/mesas', label: 'Mesas' },
                  { to: '/', label: 'Design system' }
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    aria-label={item.label}
                    title={item.label}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-11 items-center rounded-md px-3 text-body-sm focus-ring',
                        isActive
                          ? 'bg-background-tertiary font-medium text-text-primary'
                          : 'text-text-muted hover:text-text-primary'
                      )
                    }
                  >
                    <svg
                      aria-hidden="true"
                      className="sm:hidden"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      {item.to === '/mesas' ? (
                        <>
                          <rect x="3" y="3" width="7" height="7" rx="2" />
                          <rect x="14" y="3" width="7" height="7" rx="2" />
                          <rect x="3" y="14" width="7" height="7" rx="2" />
                          <rect x="14" y="14" width="7" height="7" rx="2" />
                        </>
                      ) : (
                        <>
                          <circle cx="12" cy="12" r="9" />
                          <circle cx="9" cy="8" r="1" />
                          <circle cx="15" cy="8" r="1" />
                          <circle cx="7" cy="13" r="1" />
                          <path d="M20 15h-5a3 3 0 0 0-3 3v3" />
                        </>
                      )}
                    </svg>
                    <span className="hidden sm:inline">{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>
        )}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8"
        >
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/documentacao" element={<DocumentationRoute />} />
            <Route path="/mesas" element={<MesasPage />} />
            <Route path="/mesas/:tableId" element={<MesaPage />} />
            <Route path="/" element={<DesignSystemPage />} />
          </Routes>
        </main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}
