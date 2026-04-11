import type { RoundResult } from '@/types/battle'
import styles from './BattleLog.module.css'

interface BattleLogProps {
  round: RoundResult | null
}

export function BattleLog({ round }: BattleLogProps) {
  if (!round) return <p className={styles.empty}>Nenhum round selecionado</p>

  return (
    <div className={styles.log} role="log" aria-label={`Round ${round.round_number}`}>
      {round.movements.map((m, i) => (
        <div key={`m-${i}`} className={`${styles.event} ${styles.movement}`}>
          {m.icon} {m.creature} moveu de ({m.from[0]},{m.from[1]}) para ({m.to[0]},{m.to[1]})
        </div>
      ))}

      {round.battles.map((b, i) => (
        <div key={`b-${i}`} className={`${styles.event} ${styles.battle}`}>
          <div>
            ⚔️ Batalha em ({b.cell[0]},{b.cell[1]})
          </div>
          <div className={styles.winner}>
            🏆 {b.winner.icon} {b.winner.creature} venceu! <span className={styles.points}>+{b.winner.points_earned} pts</span>
          </div>
          {b.defeated.map((d, j) => (
            <div key={j} className={styles.defeated}>
              💀 {d.icon} {d.creature} (⚡{d.power}) derrotado
            </div>
          ))}
        </div>
      ))}

      {round.movements.length === 0 && round.battles.length === 0 && (
        <p className={styles.empty}>Nenhum evento neste round</p>
      )}
    </div>
  )
}
