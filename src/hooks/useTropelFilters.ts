import { useSearchParams } from 'react-router-dom'
import type { TropelFilters, VitalState, SortOption } from '../types'

const VALID_SIZES = [10, 20, 50] as const

export function useTropelFilters(): [TropelFilters, (next: Partial<TropelFilters>) => void] {
  const [params, setParams] = useSearchParams()

  const rawSize = Number(params.get('size') ?? 10)
  const size = (VALID_SIZES.includes(rawSize as 10 | 20 | 50) ? rawSize : 10) as 10 | 20 | 50

  const filters: TropelFilters = {
    page: Number(params.get('page') ?? 0),
    size,
    species: params.get('species') ?? undefined,
    vitalState: (params.get('vitalState') as VitalState) ?? undefined,
    sectorId: params.get('sectorId') ?? undefined,
    q: params.get('q') ?? undefined,
    sort: (params.get('sort') as SortOption) ?? undefined,
  }

  function setFilters(next: Partial<TropelFilters>) {
    const merged = { ...filters, ...next }
    const newParams = new URLSearchParams()

    // Resetea a página 0 cuando cambia cualquier filtro que no sea page
    const isFilterChange = Object.keys(next).some((k) => k !== 'page')
    const page = isFilterChange ? 0 : (merged.page ?? 0)

    newParams.set('page', String(page))
    newParams.set('size', String(merged.size))
    if (merged.species) newParams.set('species', merged.species)
    if (merged.vitalState) newParams.set('vitalState', merged.vitalState)
    if (merged.sectorId) newParams.set('sectorId', merged.sectorId)
    if (merged.q) newParams.set('q', merged.q)
    if (merged.sort) newParams.set('sort', merged.sort)

    setParams(newParams, { replace: false })
  }

  return [filters, setFilters]
}
