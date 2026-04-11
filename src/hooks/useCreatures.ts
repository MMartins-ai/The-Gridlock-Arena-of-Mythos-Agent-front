import { useState, useEffect, useCallback } from 'react'
import type { Creature, CreatureCreate, CreatureUpdate, Paginated } from '@/types/creature'
import * as creatureService from '@/services/creature-service'

interface UseCreaturesReturn {
  creatures: Creature[]
  total: number
  page: number
  pages: number
  loading: boolean
  error: string | null
  setPage: (p: number) => void
  create: (data: CreatureCreate) => Promise<Creature>
  update: (id: number, data: CreatureUpdate) => Promise<Creature>
  remove: (id: number) => Promise<void>
  refresh: () => void
}

export function useCreatures(pageSize = 10): UseCreaturesReturn {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Creature> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPage = useCallback(async (p: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await creatureService.listCreatures(p, pageSize)
      setData(result)
    } catch {
      setError('Erro ao carregar criaturas')
    } finally {
      setLoading(false)
    }
  }, [pageSize])

  useEffect(() => {
    fetchPage(page)
  }, [page, fetchPage])

  const create = useCallback(
    async (input: CreatureCreate) => {
      const created = await creatureService.createCreature(input)
      await fetchPage(page)
      return created
    },
    [fetchPage, page],
  )

  const update = useCallback(
    async (id: number, input: CreatureUpdate) => {
      const updated = await creatureService.updateCreature(id, input)
      await fetchPage(page)
      return updated
    },
    [fetchPage, page],
  )

  const remove = useCallback(
    async (id: number) => {
      await creatureService.deleteCreature(id)
      await fetchPage(page)
    },
    [fetchPage, page],
  )

  const refresh = useCallback(() => fetchPage(page), [fetchPage, page])

  return {
    creatures: data?.items ?? [],
    total: data?.total ?? 0,
    page,
    pages: data ? Math.ceil(data.total / (data.size || pageSize)) : 0,
    loading,
    error,
    setPage,
    create,
    update,
    remove,
    refresh,
  }
}
