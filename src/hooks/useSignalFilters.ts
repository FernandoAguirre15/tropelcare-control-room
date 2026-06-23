import { useSearchParams } from 'react-router-dom'
import type { SignalFilters, SignalType, Severity, SignalStatus } from '../types'

export function useSignalFilters(): [SignalFilters, (next: Partial<SignalFilters>) => void] {
  const [params, setParams] = useSearchParams()

  const filters: SignalFilters = {
    limit: Number(params.get('limit') ?? 15),
    signalType: (params.get('signalType') as SignalType) ?? undefined,
    severity: (params.get('severity') as Severity) ?? undefined,
    status: (params.get('status') as SignalStatus) ?? undefined,
    q: params.get('q') ?? undefined,
  }

  function setFilters(next: Partial<SignalFilters>) {
    const merged = { ...filters, ...next }
    const newParams = new URLSearchParams()

    if (merged.limit) newParams.set('limit', String(merged.limit))
    if (merged.signalType) newParams.set('signalType', merged.signalType)
    if (merged.severity) newParams.set('severity', merged.severity)
    if (merged.status) newParams.set('status', merged.status)
    if (merged.q) newParams.set('q', merged.q)

    setParams(newParams, { replace: false })
  }

  return [filters, setFilters]
}
