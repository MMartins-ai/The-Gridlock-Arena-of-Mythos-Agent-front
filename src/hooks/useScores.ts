import { useState, useEffect, useCallback } from 'react'
import type { ScoresResponse, RoundsHistory } from '@/types/battle'
import * as battleService from '@/services/battle-service'

export function useScores(arenaId: number, enabled: boolean) {
  const [scores, setScores] = useState<ScoresResponse | null>(null)
  const [rounds, setRounds] = useState<RoundsHistory | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    if (!enabled) return
    setLoading(true)
    setError(null)
    try {
      const [scoresRes, roundsRes] = await Promise.all([
        battleService.getScores(arenaId),
        battleService.getRounds(arenaId),
      ])
      setScores(scoresRes)
      setRounds(roundsRes)
    } catch {
      setError('Erro ao carregar resultados')
    } finally {
      setLoading(false)
    }
  }, [arenaId, enabled])

  useEffect(() => { fetch() }, [fetch])

  return { scores, rounds, loading, error, refresh: fetch }
}
