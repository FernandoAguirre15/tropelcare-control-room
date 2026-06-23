import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getTropelById } from '../api'
import type { TropelDetail } from '../types'
import { VitalBadge, SignalStatusBadge, SeverityBadge } from '../components/StatusBadge'

export default function TropelDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [tropel, setTropel] = useState<TropelDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    getTropelById(id)
      .then(setTropel)
      .catch(() => setError('No se pudo cargar el tropel.'))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-mono text-neon-cyan animate-pulse text-sm">Loading tropel data...</p>
      </div>
    )
  }

  if (error || !tropel) {
    return (
      <div className="text-center py-24">
        <p className="text-neon-red font-mono text-sm">{error || 'Tropel no encontrado.'}</p>
        <Link to="/tropels" className="mt-4 inline-block text-xs font-mono text-gray-400 hover:text-gray-200 underline">
          ← Volver al atlas
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <Link to="/tropels" className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors">
        ← Volver al atlas
      </Link>

      <div className="mt-6 mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">
            {tropel.species} · {tropel.sectorName}
          </p>
          <h1 className="text-3xl font-semibold text-gray-100">{tropel.name}</h1>
          <p className="text-gray-400 mt-2 text-sm leading-relaxed">{tropel.description}</p>
        </div>
        <div className="shrink-0">
          <VitalBadge state={tropel.vitalState} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-bunker-900 border border-gray-800 rounded-lg p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Chaos Index</p>
          <p className="text-2xl font-mono font-semibold text-neon-red">
            {tropel.chaosIndex.toFixed(2)}
          </p>
        </div>
        <div className="bg-bunker-900 border border-gray-800 rounded-lg p-4">
          <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Última actualización</p>
          <p className="text-sm font-mono text-gray-300">
            {new Date(tropel.updatedAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Señales del tropel */}
      {tropel.signals && tropel.signals.length > 0 && (
        <div>
          <h2 className="text-sm font-mono text-gray-400 uppercase tracking-wider mb-3">
            Señales asociadas
          </h2>
          <div className="space-y-2">
            {tropel.signals.map((signal) => (
              <Link
                key={signal.id}
                to={`/signals/${signal.id}`}
                className="flex items-center justify-between bg-bunker-900 border border-gray-800 rounded-lg px-4 py-3 hover:border-gray-600 transition-colors"
              >
                <span className="text-sm text-gray-300 font-mono truncate mr-4">
                  {signal.message}
                </span>
                <div className="flex gap-2 shrink-0">
                  <SeverityBadge severity={signal.severity} />
                  <SignalStatusBadge status={signal.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
