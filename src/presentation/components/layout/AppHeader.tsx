import { Link, NavLink } from 'react-router-dom'
import { LayoutGrid, Palette } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

const navigation = [
  { to: '/mesas', label: 'Mesas', Icon: LayoutGrid },
  { to: '/', label: 'Design system', Icon: Palette }
]

export function AppHeader() {
  return (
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
          {navigation.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              aria-label={label}
              title={label}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-11 items-center rounded-md px-3 text-body-sm focus-ring',
                  isActive
                    ? 'bg-background-tertiary font-medium text-text-primary'
                    : 'text-text-muted hover:text-text-primary'
                )
              }
            >
              <Icon size={20} strokeWidth={1.5} className="sm:hidden" />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
