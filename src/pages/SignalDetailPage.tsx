import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSignalById, updateSignalStatus } from '../api'
import type { Signal, UpdateSignalStatus } from '../types'
import { SignalStatusBadge, SeverityBadge } from '../components/StatusBadge'

export default function SignalDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [signal, setSignal] = useState<Signal | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (!id) return
    getSignalById(id)
      .then(setSignal)
      .catch(() => setError('No se pudo cargar la señal.'))
      .finally(() => setIsLoading(false))
  }, [id])

  async function handleUpdateStatus(status: UpdateSignalStatus) {
    if (!signal || isUpdating) return
    setIsUpdating(true)
    setUpdateError('')
    setSuccessMsg('')

    // Guarda el estado anterior por si falla
    const prevStatus = signal.status

    try {
      const updated = await updateSignalStatus(signal.id, status)
      setSignal(updated)
      setSuccessMsg(`Estado actualizado a ${status}`)
    } catch {
      setUpdateError('No se pudo actualizar el estado. Intenta de nuevo.')
      // Restaura el estado anterior
      setSignal((prev) => prev ? { ...prev, status: prevStatus } : prev)
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-mono text-neon-yellow animate-pulse text-sm">
          Loading signal data...
        </p>
      </div>
    )
  }

  if (error || !signal) {
    return (
      <div className="text-center py-24">
        <p className="text-neon-red font-mono text-sm">{error || 'Señal no encontrada.'}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 text-xs font-mono text-gray-400 hover:text-gray-200 underline"
        >
          ← Volver
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors"
      >
        ← Volver al feed
      </button>

      <div className="mt-6 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <SeverityBadge severity={signal.severity} />
          <SignalStatusBadge status={signal.status} />
          <span className="text-xs font-mono text-gray-500 uppercase">{signal.signalType}</span>
        </div>
        <p className="text-xl font-mono text-gray-100 leading-relaxed">{signal.message}</p>
        <p className="text-sm text-gray-500 mt-2 font-mono">
          Tropel: {signal.tropelName} · {new Date(signal.createdAt).toLocaleString()}
        </p>
      </div>

      {/* Acciones de estado */}
      <div className="bg-bunker-900 border border-gray-800 rounded-lg p-5">
        <p className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-4">
          Actualizar estado
        </p>

        <div className="flex gap-3 flex-wrap">
          <button
            disabled={isUpdating || signal.status === 'PROCESANDO'}
            onClick={() => handleUpdateStatus('PROCESANDO')}
            className="px-4 py-2 text-sm font-mono border border-neon-cyan/40 text-neon-cyan rounded hover:bg-neon-cyan/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? 'Actualizando...' : 'Marcar PROCESANDO'}
          </button>
          <button
            disabled={isUpdating || signal.status === 'ATENDIDA'}
            onClick={() => handleUpdateStatus('ATENDIDA')}
            className="px-4 py-2 text-sm font-mono border border-neon-green/40 text-neon-green rounded hover:bg-neon-green/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {isUpdating ? 'Actualizando...' : 'Marcar ATENDIDA'}
          </button>
        </div>

        {successMsg && (
          <p className="mt-3 text-xs font-mono text-neon-green border border-neon-green/30 bg-neon-green/5 rounded px-3 py-2">
            ✓ {successMsg}
          </p>
        )}

        {updateError && (
          <div className="mt-3">
            <p className="text-xs font-mono text-neon-red border border-neon-red/30 bg-neon-red/5 rounded px-3 py-2">
              {updateError}
            </p>
            <button
              onClick={() => setUpdateError('')}
              className="mt-1 text-xs font-mono text-gray-500 hover:text-gray-300 underline"
            >
              Cerrar error
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
