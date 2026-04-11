import { useState, useCallback } from 'react'
import type { AddParticipantRequest, ArenaParticipant } from '@/types/arena'
import { addParticipant } from '@/services/arena-service'

export function useParticipants(arenaId: number) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const add = useCallback(
    async (data: AddParticipantRequest): Promise<ArenaParticipant> => {
      setLoading(true)
      setError(null)
      try {
        const participant = await addParticipant(arenaId, data)
        return participant
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao adicionar participante'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [arenaId],
  )

  return { add, loading, error }
}
