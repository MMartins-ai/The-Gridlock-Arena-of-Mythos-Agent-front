import type { SimulationResult, RoundResult, ScoresResponse, RoundsHistory } from '@/types/battle'
import { apiFetch } from './api-client'

export function simulate(arenaId: number): Promise<SimulationResult> {
  return apiFetch<SimulationResult>(`/arenas/${arenaId}/simulate`, { method: 'POST' })
}

export function nextRound(arenaId: number): Promise<RoundResult> {
  return apiFetch<RoundResult>(`/arenas/${arenaId}/next-round`, { method: 'POST' })
}

export function getScores(arenaId: number): Promise<ScoresResponse> {
  return apiFetch<ScoresResponse>(`/arenas/${arenaId}/scores`)
}

export function getRounds(arenaId: number): Promise<RoundsHistory> {
  return apiFetch<RoundsHistory>(`/arenas/${arenaId}/rounds`)
}
