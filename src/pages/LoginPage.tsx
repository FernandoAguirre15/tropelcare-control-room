import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [teamCode, setTeamCode] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    try {
      await login({ teamCode, email, password })
      navigate('/dashboard')
    } catch {
      setError('Credenciales incorrectas. Verifica tu team code, email y contraseña.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bunker-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <p className="font-mono text-neon-green text-xs tracking-widest mb-2 animate-flicker">
            TUCKERSOFT SYSTEMS
          </p>
          <h1 className="font-mono text-2xl font-semibold text-gray-100 tracking-tight">
            TropelCare
          </h1>
          <p className="text-gray-500 text-sm mt-1">Control Room Access</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="teamCode"
              className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5"
            >
              Team Code
            </label>
            <input
              id="teamCode"
              type="text"
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value)}
              placeholder="TEAM-0XX"
              required
              className="w-full bg-bunker-800 border border-gray-700 rounded px-3 py-2.5 text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-neon-green/60 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@tuckersoft.com"
              required
              className="w-full bg-bunker-800 border border-gray-700 rounded px-3 py-2.5 text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-neon-green/60 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-bunker-800 border border-gray-700 rounded px-3 py-2.5 text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-neon-green/60 transition-colors"
            />
          </div>

          {error && (
            <p className="text-neon-red text-xs font-mono border border-neon-red/30 bg-neon-red/5 rounded px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-neon-green/10 border border-neon-green/40 text-neon-green font-mono text-sm uppercase tracking-widest py-2.5 rounded hover:bg-neon-green/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Connecting...' : 'Access Console'}
          </button>
        </form>
      </div>
    </div>
  )
}
