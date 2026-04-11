import type { Arena, ArenaDetail, ArenaCreate, ArenaParticipant, AddParticipantRequest } from '@/types/arena'
import type { Paginated } from '@/types/creature'
import { apiFetch } from './api-client'

export function listArenas(page: number, size: number): Promise<Paginated<Arena>> {
  return apiFetch<Paginated<Arena>>(`/arenas?page=${page}&size=${size}`)
}

export function createArena(data: ArenaCreate): Promise<ArenaDetail> {
  return apiFetch<ArenaDetail>('/arenas', { method: 'POST', body: data })
}

export function getArena(id: number): Promise<ArenaDetail> {
  return apiFetch<ArenaDetail>(`/arenas/${id}`)
}

export function deleteArena(id: number): Promise<void> {
  return apiFetch<void>(`/arenas/${id}`, { method: 'DELETE' })
}

export function addParticipant(arenaId: number, data: AddParticipantRequest): Promise<ArenaParticipant> {
  return apiFetch<ArenaParticipant>(`/arenas/${arenaId}/participants`, { method: 'POST', body: data })
}
