import { useState, useEffect, useCallback } from 'react'
import type { ArenaDetail } from '@/types/arena'
import * as arenaService from '@/services/arena-service'

export function useArena(id: number | null) {
  const [arena, setArena] = useState<ArenaDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchArena = useCallback(async () => {
    if (id === null) return
    setLoading(true)
    setError(null)
    try {
      const result = await arenaService.getArena(id)
      setArena(result)
    } catch {
      setError('Erro ao carregar arena')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchArena()
  }, [fetchArena])

  return { arena, loading, error, refresh: fetchArena }
}
