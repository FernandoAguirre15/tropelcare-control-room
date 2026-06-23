// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginPayload {
  teamCode: string
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  teamCode: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

// ─── Tropels ─────────────────────────────────────────────────────────────────

export type VitalState = 'STABLE' | 'WARNING' | 'CRITICAL' | 'DORMANT'
export type SortOption = 'name,asc' | 'updatedAt,desc' | 'chaosIndex,desc'

export interface Tropel {
  id: string
  name: string
  species: string
  vitalState: VitalState
  chaosIndex: number
  sectorId: string
  sectorName: string
  updatedAt: string
}

export interface TropelDetail extends Tropel {
  description: string
  signals: Signal[]
}

export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  currentPage: number
  size: number
}

export interface TropelFilters {
  page: number
  size: 10 | 20 | 50
  species?: string
  vitalState?: VitalState
  sectorId?: string
  q?: string
  sort?: SortOption
}

// ─── Signals ─────────────────────────────────────────────────────────────────

export type SignalType = 'ALERT' | 'WARNING' | 'INFO' | 'CRITICAL'
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'
export type SignalStatus = 'PENDIENTE' | 'PROCESANDO' | 'ATENDIDA'

export interface Signal {
  id: string
  signalType: SignalType
  severity: Severity
  status: SignalStatus
  message: string
  tropelId: string
  tropelName: string
  createdAt: string
  updatedAt: string
}

export interface SignalFeedResponse {
  items: Signal[]
  nextCursor: string | null
  hasMore: boolean
  totalEstimate: number
}

export interface SignalFilters {
  cursor?: string
  limit?: number
  signalType?: SignalType
  severity?: Severity
  status?: SignalStatus
  q?: string
}

export type UpdateSignalStatus = 'PROCESANDO' | 'ATENDIDA'

// ─── Sectors ─────────────────────────────────────────────────────────────────

export interface Sector {
  id: string
  name: string
  tropelCount: number
  alertLevel: string
}

export interface StoryStage {
  index: number
  title: string
  description: string
  metric: string
  metricLabel: string
  visualKey: string
}

export interface SectorStory {
  sectorId: string
  sectorName: string
  stages: StoryStage[]
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardSummary {
  totalTropels: number
  criticalTropels: number
  pendingSignals: number
  sectorsOnAlert: number
}
