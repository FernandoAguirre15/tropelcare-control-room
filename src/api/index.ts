import { apiClient } from './client'
import type {
  AuthResponse,
  LoginPayload,
  AuthUser,
  DashboardSummary,
  PaginatedResponse,
  Tropel,
  TropelDetail,
  TropelFilters,
  Signal,
  SignalFeedResponse,
  SignalFilters,
  UpdateSignalStatus,
  Sector,
  SectorStory,
} from '../types'

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', payload)
  return data
}

export async function getMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/auth/me')
  return data
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary')
  return data
}

// ─── Tropels ─────────────────────────────────────────────────────────────────

export async function getTropels(
  filters: TropelFilters,
  signal?: AbortSignal
): Promise<PaginatedResponse<Tropel>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
  )
  const { data } = await apiClient.get<PaginatedResponse<Tropel>>('/tropels', {
    params,
    signal,
  })
  return data
}

export async function getTropelById(id: string): Promise<TropelDetail> {
  const { data } = await apiClient.get<TropelDetail>(`/tropels/${id}`)
  return data
}

// ─── Signals ─────────────────────────────────────────────────────────────────

export async function getSignalsFeed(
  filters: SignalFilters,
  signal?: AbortSignal
): Promise<SignalFeedResponse> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')
  )
  const { data } = await apiClient.get<SignalFeedResponse>('/signals/feed', {
    params,
    signal,
  })
  return data
}

export async function getSignalById(id: string): Promise<Signal> {
  const { data } = await apiClient.get<Signal>(`/signals/${id}`)
  return data
}

export async function updateSignalStatus(
  id: string,
  status: UpdateSignalStatus
): Promise<Signal> {
  const { data } = await apiClient.patch<Signal>(`/signals/${id}/status`, {
    status,
  })
  return data
}

// ─── Sectors ─────────────────────────────────────────────────────────────────

export async function getSectors(): Promise<Sector[]> {
  const { data } = await apiClient.get<Sector[]>('/sectors')
  return data
}

export async function getSectorStory(id: string): Promise<SectorStory> {
  const { data } = await apiClient.get<SectorStory>(`/sectors/${id}/story`)
  return data
}
