import type { VitalState, SignalStatus, Severity } from '../types'

const vitalColors: Record<VitalState, string> = {
  STABLE: 'text-neon-green border-neon-green/40 bg-neon-green/5',
  WARNING: 'text-neon-yellow border-neon-yellow/40 bg-neon-yellow/5',
  CRITICAL: 'text-neon-red border-neon-red/40 bg-neon-red/5',
  DORMANT: 'text-gray-400 border-gray-600 bg-gray-800',
}

const statusColors: Record<SignalStatus, string> = {
  PENDIENTE: 'text-neon-yellow border-neon-yellow/40 bg-neon-yellow/5',
  PROCESANDO: 'text-neon-cyan border-neon-cyan/40 bg-neon-cyan/5',
  ATENDIDA: 'text-neon-green border-neon-green/40 bg-neon-green/5',
}

const severityColors: Record<Severity, string> = {
  LOW: 'text-gray-400 border-gray-600',
  MEDIUM: 'text-neon-yellow border-neon-yellow/40',
  HIGH: 'text-orange-400 border-orange-400/40',
  EXTREME: 'text-neon-red border-neon-red/40',
}

export function VitalBadge({ state }: { state: VitalState }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 text-xs font-mono border rounded uppercase tracking-wider ${vitalColors[state]}`}
    >
      {state}
    </span>
  )
}

export function SignalStatusBadge({ status }: { status: SignalStatus }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 text-xs font-mono border rounded uppercase tracking-wider ${statusColors[status]}`}
    >
      {status}
    </span>
  )
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 text-xs font-mono border rounded uppercase tracking-wider ${severityColors[severity]}`}
    >
      {severity}
    </span>
  )
}
