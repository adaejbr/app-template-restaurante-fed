import { NavLink } from 'react-router-dom'

export default function BottomNavigation() {
    return (
        <nav
            aria-label = "Navegação principal"
            className = "fixed inset-x-0 bottom-0 z-10 bg-primary-900 text-white"
        >
            <div className = "mx-auto grid max-w-4xl grid-cols-3 p-2">
                {[
                    { label:  'Mesas', to: '/mesas' },
                    { label:  'Cardápio', to: '/cardapio' },
                    { label:  'Pedidos', to: '/pedidos' }
                ].map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `rounded-md px-2 py-3 text-center text-body-sm
               focus-visible:outline focus-visible:outline-2
               focus-visible:outline-white
               ${isActive ? 'bg-secondary-500 text-text-inverse' : 'hover:bg-primary-800'}`
            }
            >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}