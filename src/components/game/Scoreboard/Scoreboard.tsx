import type { ScoreEntry } from '@/types/battle'
import type { ArenaParticipant } from '@/types/arena'
import styles from './Scoreboard.module.css'

interface ScoreboardProps {
  participants: ArenaParticipant[]
  scores?: ScoreEntry[]
}

export function Scoreboard({ participants, scores }: ScoreboardProps) {
  // Use scores if provided, otherwise derive from participants
  const entries = scores
    ? scores.map((s) => ({
        icon: s.icon,
        name: s.creature,
        score: s.score,
        alive: true,
      }))
    : [...participants]
        .sort((a, b) => b.score - a.score)
        .map((p) => ({
          icon: p.creature_icon,
          name: p.creature_name,
          score: p.score,
          alive: p.is_alive,
        }))

  return (
    <div className={styles.scoreboard} role="list" aria-label="Placar">
      {entries.map((e, i) => (
        <div
          key={i}
          className={`${styles.entry} ${!e.alive ? styles.eliminated : ''}`}
          role="listitem"
        >
          <span className={styles.icon}>{e.icon}</span>
          <span className={styles.name}>{e.name}</span>
          <span className={styles.score}>{e.score} pts</span>
          <span className={styles.status}>{e.alive ? '❤️' : '💀'}</span>
        </div>
      ))}
    </div>
  )
}
