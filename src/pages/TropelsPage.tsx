import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTropels } from '../api'
import type { PaginatedResponse, Tropel, SortOption, VitalState } from '../types'
import { useTropelFilters } from '../hooks/useTropelFilters'
import { VitalBadge } from '../components/StatusBadge'

export default function TropelsPage() {
  const [filters, setFilters] = useTropelFilters()
  const [data, setData] = useState<PaginatedResponse<Tropel> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  // Referencia al AbortController para cancelar requests anteriores
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    // Cancela la request anterior si llega una nueva
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsLoading(true)
    setError('')

    getTropels(filters, controller.signal)
      .then((res) => {
        setData(res)
        setIsLoading(false)
      })
      .catch((err) => {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return
        setError('Error al cargar los tropeles.')
        setIsLoading(false)
      })

    return () => controller.abort()
  }, [filters.page, filters.size, filters.species, filters.vitalState, filters.sectorId, filters.q, filters.sort])

  const vitalStates: VitalState[] = ['STABLE', 'WARNING', 'CRITICAL', 'DORMANT']
  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'name,asc', label: 'Nombre A-Z' },
    { value: 'updatedAt,desc', label: 'Más recientes' },
    { value: 'chaosIndex,desc', label: 'Mayor caos' },
  ]

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-mono text-neon-cyan uppercase tracking-widest mb-1">Atlas</p>
        <h1 className="text-2xl font-semibold text-gray-100">Tropeles</h1>
        {data && (
          <p className="text-sm text-gray-500 mt-1 font-mono">
            {data.totalElements} criaturas registradas
          </p>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="search"
          placeholder="Buscar por nombre..."
          defaultValue={filters.q ?? ''}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setFilters({ q: (e.target as HTMLInputElement).value || undefined })
            }
          }}
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-100 placeholder-gray-600 focus:outline-none focus:border-neon-cyan/60 w-56"
        />

        <select
          value={filters.vitalState ?? ''}
          onChange={(e) =>
            setFilters({ vitalState: (e.target.value as VitalState) || undefined })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-cyan/60"
        >
          <option value="">Todos los estados</option>
          {vitalStates.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.sort ?? ''}
          onChange={(e) =>
            setFilters({ sort: (e.target.value as SortOption) || undefined })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-cyan/60"
        >
          <option value="">Ordenar por...</option>
          {sortOptions.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <select
          value={filters.size}
          onChange={(e) =>
            setFilters({ size: Number(e.target.value) as 10 | 20 | 50 })
          }
          className="bg-bunker-800 border border-gray-700 rounded px-3 py-2 text-sm font-mono text-gray-300 focus:outline-none focus:border-neon-cyan/60"
        >
          {[10, 20, 50].map((n) => (
            <option key={n} value={n}>{n} por página</option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-bunker-900 border border-gray-800 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-5 gap-4 px-4 py-2 border-b border-gray-800 text-xs font-mono text-gray-500 uppercase tracking-wider">
          <span>Nombre</span>
          <span>Especie</span>
          <span>Estado</span>
          <span>Caos</span>
          <span>Sector</span>
        </div>

        {/* Rows — mismo tamaño independientemente de loading */}
        <div className="divide-y divide-gray-800/50">
          {isLoading ? (
            Array.from({ length: filters.size }).map((_, i) => (
              <div key={i} className="grid grid-cols-5 gap-4 px-4 py-3">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="h-4 bg-bunker-800 rounded animate-pulse" />
                ))}
              </div>
            ))
          ) : error ? (
            <div className="px-4 py-8 text-center">
              <p className="text-neon-red font-mono text-sm">{error}</p>
            </div>
          ) : data?.content.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-gray-500 font-mono text-sm">
                Sin resultados para los filtros seleccionados.
              </p>
            </div>
          ) : (
            data?.content.map((tropel) => (
              <Link
                key={tropel.id}
                to={`/tropels/${tropel.id}`}
                className="grid grid-cols-5 gap-4 px-4 py-3 hover:bg-bunker-800/50 transition-colors"
              >
                <span className="text-sm text-gray-100 font-mono truncate">
                  {tropel.name}
                </span>
                <span className="text-sm text-gray-400 truncate">{tropel.species}</span>
                <span>
                  <VitalBadge state={tropel.vitalState} />
                </span>
                <span className="text-sm font-mono text-gray-300">
                  {tropel.chaosIndex.toFixed(1)}
                </span>
                <span className="text-sm text-gray-400 truncate">{tropel.sectorName}</span>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Paginación */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs font-mono text-gray-500">
            Página {data.currentPage + 1} de {data.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={data.currentPage === 0}
              onClick={() => setFilters({ page: data.currentPage - 1 })}
              className="px-3 py-1.5 text-xs font-mono border border-gray-700 rounded text-gray-400 hover:text-gray-200 hover:border-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ← Anterior
            </button>
            <button
              disabled={data.currentPage >= data.totalPages - 1}
              onClick={() => setFilters({ page: data.currentPage + 1 })}
              className="px-3 py-1.5 text-xs font-mono border border-gray-700 rounded text-gray-400 hover:text-gray-200 hover:border-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
