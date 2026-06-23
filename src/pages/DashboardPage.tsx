import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDashboardSummary } from '../api'
import type { DashboardSummary } from '../types'

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch(() => setError('No se pudo cargar el dashboard. Intenta de nuevo.'))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-mono text-neon-green animate-pulse text-sm">
          Loading telemetry...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-24">
        <p className="text-neon-red font-mono text-sm">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 text-xs font-mono text-gray-400 hover:text-gray-200 underline"
        >
          Retry
        </button>
      </div>
    )
  }

  const metrics = summary
    ? [
        {
          label: 'Total Tropeles',
          value: summary.totalTropels,
          color: 'text-neon-cyan',
          border: 'border-neon-cyan/30',
        },
        {
          label: 'Estado Crítico',
          value: summary.criticalTropels,
          color: 'text-neon-red',
          border: 'border-neon-red/30',
        },
        {
          label: 'Señales Pendientes',
          value: summary.pendingSignals,
          color: 'text-neon-yellow',
          border: 'border-neon-yellow/30',
        },
        {
          label: 'Sectores en Alerta',
          value: summary.sectorsOnAlert,
          color: 'text-orange-400',
          border: 'border-orange-400/30',
        },
      ]
    : []

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-mono text-neon-green uppercase tracking-widest mb-1">
          Sistema Operativo
        </p>
        <h1 className="text-2xl font-semibold text-gray-100">
          Control Room
        </h1>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {metrics.map(({ label, value, color, border }) => (
          <div
            key={label}
            className={`bg-bunker-900 border ${border} rounded-lg p-5`}
          >
            <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">
              {label}
            </p>
            <p className={`text-3xl font-mono font-semibold ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/tropels"
          className="group bg-bunker-900 border border-gray-700 hover:border-neon-cyan/40 rounded-lg p-6 transition-colors"
        >
          <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">
            Atlas
          </p>
          <p className="text-lg font-semibold text-gray-100 group-hover:text-neon-cyan transition-colors">
            Ver Tropeles →
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Filtros, búsqueda y paginación
          </p>
        </Link>

        <Link
          to="/signals"
          className="group bg-bunker-900 border border-gray-700 hover:border-neon-yellow/40 rounded-lg p-6 transition-colors"
        >
          <p className="font-mono text-xs text-gray-500 uppercase tracking-wider mb-1">
            Feed
          </p>
          <p className="text-lg font-semibold text-gray-100 group-hover:text-neon-yellow transition-colors">
            Ver Señales →
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Scroll infinito y atención de alertas
          </p>
        </Link>
      </div>
    </div>
  )
}
