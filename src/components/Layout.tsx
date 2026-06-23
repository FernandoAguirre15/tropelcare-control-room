import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/tropels', label: 'Tropeles' },
  { to: '/signals', label: 'Señales' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-bunker-950 text-gray-100 font-display">
      {/* Navbar */}
      <header className="border-b border-neon-green/20 bg-bunker-900/80 backdrop-blur sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-mono text-neon-green font-semibold tracking-widest text-sm animate-flicker">
            TROPELCARE <span className="text-gray-500">// CONTROL ROOM</span>
          </span>

          <ul className="flex items-center gap-1">
            {navItems.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'text-neon-green border border-neon-green/40 bg-neon-green/5'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-gray-500">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs font-mono text-neon-red/70 hover:text-neon-red transition-colors uppercase tracking-wider"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
