import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useArena } from '@/hooks/useArena'
import { useParticipants } from '@/hooks/useParticipants'
import { useSimulation } from '@/hooks/useSimulation'
import { useScores } from '@/hooks/useScores'
import { listCreatures } from '@/services/creature-service'
import type { Creature } from '@/types/creature'
import type { MoveDirection } from '@/types/arena'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { Select } from '@/components/ui/Select/Select'
import { MoveSelector } from '@/components/game/MoveSelector/MoveSelector'
import { MoveSequence } from '@/components/game/MoveSequence/MoveSequence'
import { RoutePreview } from '@/components/game/RoutePreview/RoutePreview'
import { ArenaGrid } from '@/components/game/ArenaGrid/ArenaGrid'
import { BattleLog } from '@/components/game/BattleLog/BattleLog'
import { Scoreboard } from '@/components/game/Scoreboard/Scoreboard'
import { PlaybackControls } from '@/components/game/PlaybackControls/PlaybackControls'
import { ResultsTable } from '@/components/game/ResultsTable/ResultsTable'
import { useToast } from '@/components/ui/Toast/Toast'
import { formatDate } from '@/utils/format'
import styles from './ArenaDetailPage.module.css'

type ViewMode = 'setup' | 'simulation' | 'results'

export default function ArenaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const arenaId = id ? Number(id) : null
  const { arena, loading, error, refresh } = useArena(arenaId)
  const { add, loading: addLoading, error: addError } = useParticipants(arenaId ?? 0)
  const sim = useSimulation(arenaId ?? 0)
  const isFinished = arena?.status === 'finished'
  const { scores, rounds: roundsHistory, loading: scoresLoading } = useScores(arenaId ?? 0, isFinished ?? false)

  const [viewMode, setViewMode] = useState<ViewMode>('setup')
  const [creatures, setCreatures] = useState<Creature[]>([])
  const [selectedCreatureId, setSelectedCreatureId] = useState('')
  const [moves, setMoves] = useState<MoveDirection[]>([])
  const [simType, setSimType] = useState<'full' | 'step'>('full')

  const fetchCreatures = useCallback(async () => {
    try {
      const result = await listCreatures(1, 100)
      setCreatures(result.items)
    } catch {
      // silently fail
    }
  }, [])

  useEffect(() => { fetchCreatures() }, [fetchCreatures])

  // Auto-switch view based on arena status
  const arenaStatus = arena?.status
  useEffect(() => {
    if (!arenaStatus) return
    if (arenaStatus === 'finished') {
      setViewMode('results')
    } else if (sim.rounds.length > 0) {
      setViewMode('simulation')
    }
  }, [arenaStatus, sim.rounds.length])

  const selectedCreature = creatures.find((c) => c.id === Number(selectedCreatureId))

  const availableCreatures = creatures.filter(
    (c) => !arena?.participants.some((p) => p.creature_id === c.id),
  )

  const handleAddParticipant = async () => {
    if (!selectedCreatureId || moves.length === 0) return
    try {
      await add({ creature_id: Number(selectedCreatureId), moves })
      showToast('Participante adicionado')
      setSelectedCreatureId('')
      setMoves([])
      await refresh()
    } catch {
      showToast(addError ?? 'Erro ao adicionar participante', 'error')
    }
  }

  const handleSimulate = async () => {
    if (simType === 'full') {
      await sim.fullSimulation()
    } else {
      await sim.stepByStep()
    }
    setViewMode('simulation')
    await refresh()
  }

  const handleNextStep = async () => {
    await sim.stepByStep()
    await refresh()
  }

  if (loading) return <div className={styles.loading}>Carregando arena...</div>
  if (error) return <div className={styles.error}>{error}</div>
  if (!arena) return <div className={styles.error}>Arena não encontrada</div>

  const isPending = arena.status === 'pending'
  const canSimulate = isPending && arena.participants.length >= 2
  const battleCells = sim.currentRoundData?.battles.map((b) => ({ x: b.cell[1], y: b.cell[0] })) ?? []

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{arena.name}</h1>
          <Badge status={arena.status} />
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={() => navigate('/arenas')}>Voltar</Button>
          {viewMode === 'simulation' && isPending && (
            <Button variant="secondary" onClick={() => setViewMode('setup')}>Configurar</Button>
          )}
          {viewMode === 'results' && sim.rounds.length > 0 && (
            <Button variant="secondary" onClick={() => { sim.goToFirst(); setViewMode('simulation') }}>
              🔄 Replay
            </Button>
          )}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.gridSection}>
          {/* Simulation view */}
          {viewMode === 'simulation' && sim.currentBoard ? (
            <ArenaGrid participants={[]} board={sim.currentBoard} battleCells={battleCells} />
          ) : viewMode === 'results' ? (
            /* Finished — show final board from arena */
            <ArenaGrid participants={arena.participants} board={arena.board} />
          ) : (
            /* Setup — show initial positions */
            <ArenaGrid participants={arena.participants}>
              {isPending && selectedCreature && moves.length > 0 && (
                <RoutePreview
                  startX={selectedCreature.start_col}
                  startY={selectedCreature.start_row}
                  moves={moves}
                />
              )}
            </ArenaGrid>
          )}

          {viewMode === 'simulation' && sim.rounds.length > 0 && (
            <PlaybackControls
              currentRound={sim.currentRound}
              totalRounds={sim.rounds.length}
              autoPlay={sim.autoPlay}
              speed={sim.speed}
              onFirst={sim.goToFirst}
              onPrev={sim.goToPrev}
              onNext={sim.goToNext}
              onLast={sim.goToLast}
              onToggleAutoPlay={sim.toggleAutoPlay}
              onSpeedChange={sim.setSpeed}
            />
          )}
        </div>

        <div className={styles.sidebar}>
          {/* === RESULTS VIEW === */}
          {viewMode === 'results' && (
            <>
              {scoresLoading && <p>Carregando resultados...</p>}

              {scores && (
                <div className={styles.panel}>
                  <h2 className={styles.panelTitle}>🏆 Ranking Final</h2>
                  <ResultsTable scores={scores.scores} />
                </div>
              )}

              {roundsHistory && (
                <div className={styles.panel}>
                  <h2 className={styles.panelTitle}>📜 Histórico de Rounds ({roundsHistory.total_rounds})</h2>
                  <ul className={styles.participantList}>
                    {roundsHistory.rounds.map((r) => (
                      <li key={r.round_number} className={styles.participantItem}>
                        <div className={styles.participantInfo}>
                          <span className={styles.participantName}>Round {r.round_number}</span>
                          <div className={styles.participantMoves}>{r.events_summary}</div>
                          <div className={styles.participantMoves}>{formatDate(r.created_at)}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={styles.panel}>
                <Link to="/arenas/nova">
                  <Button>⚔️ Nova Batalha</Button>
                </Link>
              </div>
            </>
          )}

          {/* === SIMULATION VIEW === */}
          {viewMode === 'simulation' && (
            <>
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>
                  Log de Batalha {sim.currentRoundData && `— Round ${sim.currentRoundData.round_number}`}
                </h2>
                <BattleLog round={sim.currentRoundData} />
              </div>

              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Placar</h2>
                <Scoreboard participants={arena.participants} />
              </div>

              {sim.mode === 'step' && !sim.finished && (
                <Button onClick={handleNextStep} loading={sim.loading}>
                  Próximo Round
                </Button>
              )}

              {sim.finished && (
                <Button onClick={() => { refresh(); setViewMode('results') }}>
                  Ver Resultados
                </Button>
              )}
            </>
          )}

          {/* === SETUP VIEW === */}
          {viewMode === 'setup' && (
            <>
              <div className={styles.panel}>
                <h2 className={styles.panelTitle}>Participantes ({arena.participants.length})</h2>
                {arena.participants.length === 0 ? (
                  <p>Nenhum participante adicionado</p>
                ) : (
                  <ul className={styles.participantList}>
                    {arena.participants.map((p) => (
                      <li key={p.id} className={styles.participantItem}>
                        <span className={styles.participantIcon}>{p.creature_icon}</span>
                        <div className={styles.participantInfo}>
                          <span className={styles.participantName}>{p.creature_name}</span>
                          <div className={styles.participantMoves}>
                            <MoveSequence moves={p.moves} />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {isPending && (
                <div className={styles.panel}>
                  <h2 className={styles.panelTitle}>Adicionar Participante</h2>
                  <div className={styles.addForm}>
                    <Select
                      label="Criatura"
                      name="creature"
                      value={selectedCreatureId}
                      onChange={(e) => setSelectedCreatureId(e.target.value)}
                      options={availableCreatures.map((c) => ({
                        value: String(c.id),
                        label: `${c.icon} ${c.name} (⚡${c.power})`,
                      }))}
                    />
                    <MoveSelector moves={moves} onChange={setMoves} />
                    {moves.length > 0 && <MoveSequence moves={moves} />}
                    {addError && <p className={styles.error}>{addError}</p>}
                    <Button
                      onClick={handleAddParticipant}
                      loading={addLoading}
                      disabled={!selectedCreatureId || moves.length === 0}
                    >
                      Adicionar
                    </Button>
                  </div>
                </div>
              )}

              {isPending && (
                <div className={styles.panel}>
                  <div className={styles.addForm}>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      <label>
                        <input type="radio" name="simType" value="full" checked={simType === 'full'} onChange={() => setSimType('full')} /> Simulação completa
                      </label>
                      <label>
                        <input type="radio" name="simType" value="step" checked={simType === 'step'} onChange={() => setSimType('step')} /> Passo a passo
                      </label>
                    </div>
                    <Button
                      onClick={handleSimulate}
                      loading={sim.loading}
                      disabled={!canSimulate}
                    >
                      ⚔️ Simular Batalha {!canSimulate && '(mín. 2 participantes)'}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
