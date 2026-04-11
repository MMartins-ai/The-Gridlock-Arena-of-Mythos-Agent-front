import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/services/api-client', () => ({
  apiFetch: vi.fn(),
}))

import { listCreatures, createCreature, getCreature, updateCreature, deleteCreature } from '@/services/creature-service'
import { apiFetch } from '@/services/api-client'

const mockApiFetch = vi.mocked(apiFetch)

describe('creature-service', () => {
  beforeEach(() => vi.clearAllMocks())

  it('listCreatures paginates', async () => {
    const page = { items: [], total: 0, page: 1, size: 10, pages: 0 }
    mockApiFetch.mockResolvedValue(page)
    const result = await listCreatures(1, 10)
    expect(mockApiFetch).toHaveBeenCalledWith('/creatures?page=1&size=10')
    expect(result).toEqual(page)
  })

  it('createCreature POSTs', async () => {
    const creature = { id: 1, name: 'Draco', icon: '🐉', power: 5, start_row: 0, start_col: 0, owner_id: 1, created_at: '2026-01-01' }
    mockApiFetch.mockResolvedValue(creature)
    const result = await createCreature({ name: 'Draco', icon: '🐉', power: 5, start_row: 0, start_col: 0 })
    expect(mockApiFetch).toHaveBeenCalledWith('/creatures', { method: 'POST', body: { name: 'Draco', icon: '🐉', power: 5, start_row: 0, start_col: 0 } })
    expect(result).toEqual(creature)
  })

  it('getCreature by id', async () => {
    const creature = { id: 1, name: 'Draco', icon: '🐉', power: 5, start_row: 0, start_col: 0, owner_id: 1, created_at: '2026-01-01' }
    mockApiFetch.mockResolvedValue(creature)
    const result = await getCreature(1)
    expect(mockApiFetch).toHaveBeenCalledWith('/creatures/1')
    expect(result).toEqual(creature)
  })

  it('updateCreature PUTs', async () => {
    const creature = { id: 1, name: 'Draco2', icon: '🐉', power: 7, start_row: 1, start_col: 1, owner_id: 1, created_at: '2026-01-01' }
    mockApiFetch.mockResolvedValue(creature)
    const result = await updateCreature(1, { name: 'Draco2', icon: '🐉', power: 7, start_row: 1, start_col: 1 })
    expect(mockApiFetch).toHaveBeenCalledWith('/creatures/1', { method: 'PUT', body: { name: 'Draco2', icon: '🐉', power: 7, start_row: 1, start_col: 1 } })
    expect(result).toEqual(creature)
  })

  it('deleteCreature DELETEs', async () => {
    mockApiFetch.mockResolvedValue(undefined)
    await deleteCreature(1)
    expect(mockApiFetch).toHaveBeenCalledWith('/creatures/1', { method: 'DELETE' })
  })

  it('propagates 404 error', async () => {
    mockApiFetch.mockRejectedValue({ status: 404, detail: 'Not found' })
    await expect(getCreature(999)).rejects.toEqual({ status: 404, detail: 'Not found' })
  })
})
