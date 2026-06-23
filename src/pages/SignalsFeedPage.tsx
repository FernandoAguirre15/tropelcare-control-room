import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSignalsFeed } from '../api'
import type { Signal, SignalType, Severity, SignalStatus } from '../types'
import { SignalStatusBadge, SeverityBadge } from '../components/StatusBadge'
import { useSignalFilters } from '../hooks/useSignalFilters'

export default function SignalsFeedPage() {
  const [filters, setFilters] = useSignalFilters()
  const [signals, setSignals] = useState<Signal[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [pageError, setPageError] = useState<string | null>(null)
  const [isInitial, setIsInitial] = useState(true)

  // Un solo request en vuelo a la vez
  const abortRef = useRef<AbortController | null>(null)
  // Sentinel para el IntersectionObserver
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  // IDs ya cargados (deduplicación)
  const seenIds = useRef(new Set<string>())

  // Resetea el feed completo cuando cambian los filtros
  useEffect(() => {
    setSignals([])
    setCursor(null)
    setHasMore(true)
    setIsInitial(true)
    seenIds.current.clear()
  }, [filters.signalType, filters.severity, filters.status, filters.q, filters.limit])

  const loadMore = useCallback(async () => {
    if (isFetching || !hasMore) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsFetching(true)
    setPageError(null)

    try {
      const res = await getSignalsFeed(
        { ...filters, cursor: cursor ?? undefined },
        controller.signal
      )

      const fresh = res.items.filter((s) => !seenIds.current.has(s.id))
      fresh.forEach((s) => seenIds.current.add(s.id))

      setSignals((prev) => [...prev, ...fresh])
      setCursor(res.nextCursor)
      setHasMore(res.hasMore)
      setIsInitial(false)
    } catch (err: unknown) {
      const e = err as { name?: string; code?: string }
      if (e.name === 'CanceledError' || e.code === 'ERR_CANCELED') return
      setPageError('Error al cargar más señales.')
    } finally {
      setIsFetching(false)
    }
  }, [isFetching, hasMore, cursor, filters])

  // Carga inicial
  useEffect(() => {
    if (isInitial) loadMore()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitial])

  // IntersectionObserver para carga automática al llegar al final
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          loadMore()
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, isFetching, loadMore])

  const signalTypes: SignalType[] = ['ALERT', 'WARNING', 'INFO', 'CRITICAL']
  const severities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'EXTREME']
  const statuses: SignalStatus[] = ['PENDIENTE', 'PROCESANDO', 'ATENDIDA']

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-mono text-neon-yellow uppercase tracking-widest mb-1">Feed</p>
        <h1 className="text-2xl font-semibold text-gray-100">Señales</h1>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="search"
          placeholder="Buscar señal..."
          defaultValue={filters.q ?? ''}
          onKeyDown={(e) => {
            if (e.key === 'Enter')
              setFilters({ q: (e.target as HTMLInputElement).value || undefined })
          }}
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-neon-yellow/60 w-48"
        />

        <select
          value={filters.signalType ?? ''}
          onChange={(e) =>
            setFilters({ signalType: (e.target.value as SignalType) || undefined })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-yellow/60"
        >
          <option value="">Todos los tipos</option>
          {signalTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        <select
          value={filters.severity ?? ''}
          onChange={(e) =>
            setFilters({ severity: (e.target.value as Severity) || undefined })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-yellow/60"
        >
          <option value="">Severidad</option>
          {severities.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          value={filters.status ?? ''}
          onChange={(e) =>
            setFilters({ status: (e.target.value as SignalStatus) || undefined })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-yellow/60"
        >
          <option value="">Estado</option>
          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Feed */}
      <div className="space-y-2">
        {signals.map((signal) => (
          <Link
            key={signal.id}
            to={`/signals/${signal.id}`}
            state={{ fromFeed: true }}
            className="flex items-center justify-between bg-bunker-900 border border-gray-800 rounded-lg px-4 py-3 hover:border-gray-600 transition-colors"
          >
            <div className="min-w-0 mr-4">
              <p className="text-sm text-gray-300 font-mono truncate">{signal.message}</p>
              <p className="text-xs text-gray-600 font-mono mt-0.5">
                {signal.tropelName} · {new Date(signal.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <SeverityBadge severity={signal.severity} />
              <SignalStatusBadge status={signal.status} />
            </div>
          </Link>
        ))}

        {/* Estado vacío */}
        {!isFetching && !isInitial && signals.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 font-mono text-sm">
              Sin señales para los filtros seleccionados.
            </p>
          </div>
        )}

        {/* Error en una página posterior (no borra las ya cargadas) */}
        {pageError && (
          <div className="text-center py-4">
            <p className="text-neon-red font-mono text-sm mb-2">{pageError}</p>
            <button
              onClick={() => { setPageError(null); loadMore() }}
              className="text-xs font-mono text-gray-400 hover:text-gray-200 underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Spinner de carga */}
        {isFetching && (
          <div className="text-center py-4">
            <p className="text-neon-yellow font-mono text-xs animate-pulse">
              Cargando señales...
            </p>
          </div>
        )}

        {/* Fin del feed */}
        {!hasMore && signals.length > 0 && !isFetching && (
          <p className="text-center text-xs font-mono text-gray-600 py-4">
            — Fin del feed —
          </p>
        )}

        {/* Sentinel invisible que dispara el IntersectionObserver */}
        <div ref={sentinelRef} className="h-1" />
      </div>
    </div>
  )
}
