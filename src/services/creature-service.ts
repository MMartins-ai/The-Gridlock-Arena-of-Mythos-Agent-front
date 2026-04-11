import type { Creature, CreatureCreate, CreatureUpdate, Paginated } from '@/types/creature'
import { apiFetch } from './api-client'

export function listCreatures(page: number, size: number): Promise<Paginated<Creature>> {
  return apiFetch<Paginated<Creature>>(`/creatures?page=${page}&size=${size}`)
}

export function createCreature(data: CreatureCreate): Promise<Creature> {
  return apiFetch<Creature>('/creatures', { method: 'POST', body: data })
}

export function getCreature(id: number): Promise<Creature> {
  return apiFetch<Creature>(`/creatures/${id}`)
}

export function updateCreature(id: number, data: CreatureUpdate): Promise<Creature> {
  return apiFetch<Creature>(`/creatures/${id}`, { method: 'PUT', body: data })
}

export function deleteCreature(id: number): Promise<void> {
  return apiFetch<void>(`/creatures/${id}`, { method: 'DELETE' })
}
