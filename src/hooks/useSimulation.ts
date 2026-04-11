import { useState, useCallback, useRef, useEffect } from 'react'
import type { SimulationResult, RoundResult } from '@/types/battle'
import * as battleService from '@/services/battle-service'

type SimMode = 'idle' | 'full' | 'step'

export function useSimulation(arenaId: number) {
  const [mode, setMode] = useState<SimMode>('idle')
  const [rounds, setRounds] = useState<RoundResult[]>([])
  const [currentRound, setCurrentRound] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const [speed, setSpeed] = useState(1000)
  const [finished, setFinished] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Full simulation — fetches all rounds at once
  const fullSimulation = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result: SimulationResult = await battleService.simulate(arenaId)
      setRounds(result.rounds)
      setCurrentRound(0)
      setMode('full')
      setFinished(true)
    } catch {
      setError('Erro ao simular batalha')
    } finally {
      setLoading(false)
    }
  }, [arenaId])

  // Step-by-step — fetches one round at a time
  const stepByStep = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const round: RoundResult = await battleService.nextRound(arenaId)
      setRounds((prev) => [...prev, round])
      setCurrentRound((prev) => prev + 1)
      setMode('step')
      // If the API returns less data, arena might be finished
    } catch (err) {
      // 400 means arena is finished or no participants
      setFinished(true)
      setError(err instanceof Error ? err.message : 'Erro ao avançar round')
    } finally {
      setLoading(false)
    }
  }, [arenaId])

  // Navigation
  const goToFirst = useCallback(() => setCurrentRound(0), [])
  const goToPrev = useCallback(() => setCurrentRound((r) => Math.max(0, r - 1)), [])
  const goToNext = useCallback(() => setCurrentRound((r) => Math.min(rounds.length - 1, r + 1)), [rounds.length])
  const goToLast = useCallback(() => setCurrentRound(rounds.length - 1), [rounds.length])

  // Auto-play
  useEffect(() => {
    if (autoPlay && rounds.length > 0) {
      timerRef.current = setInterval(() => {
        setCurrentRound((prev) => {
          if (prev >= rounds.length - 1) {
            setAutoPlay(false)
            return prev
          }
          return prev + 1
        })
      }, speed)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [autoPlay, rounds.length, speed])

  const toggleAutoPlay = useCallback(() => setAutoPlay((v) => !v), [])

  const currentBoard = rounds[currentRound]?.board ?? null
  const currentRoundData = rounds[currentRound] ?? null

  return {
    mode,
    rounds,
    currentRound,
    currentRoundData,
    currentBoard,
    loading,
    error,
    finished,
    autoPlay,
    speed,
    setSpeed,
    fullSimulation,
    stepByStep,
    goToFirst,
    goToPrev,
    goToNext,
    goToLast,
    toggleAutoPlay,
  }
}
