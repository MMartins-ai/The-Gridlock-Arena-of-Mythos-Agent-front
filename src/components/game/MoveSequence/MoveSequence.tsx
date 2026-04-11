import type { MoveDirection } from '@/types/arena'
import styles from './MoveSequence.module.css'

const MOVE_ICONS: Record<MoveDirection, string> = {
  UP: '⬆️',
  DOWN: '⬇️',
  LEFT: '⬅️',
  RIGHT: '➡️',
}

interface MoveSequenceProps {
  moves: MoveDirection[]
}

export function MoveSequence({ moves }: MoveSequenceProps) {
  if (moves.length === 0) {
    return <span className={styles.empty}>Nenhum movimento</span>
  }

  return (
    <div className={styles.sequence} aria-label={`Movimentos: ${moves.join(', ')}`}>
      {moves.map((m, i) => (
        <span key={i} className={styles.move}>{MOVE_ICONS[m]}</span>
      ))}
    </div>
  )
}
