import type { MoveDirection } from '@/types/arena'
import styles from './MoveSelector.module.css'

interface MoveSelectorProps {
  moves: MoveDirection[]
  onChange: (moves: MoveDirection[]) => void
  maxMoves?: number
}

export function MoveSelector({ moves, onChange, maxMoves = 3 }: MoveSelectorProps) {
  const canAdd = moves.length < maxMoves

  const addMove = (dir: MoveDirection) => {
    if (canAdd) onChange([...moves, dir])
  }

  const undo = () => {
    if (moves.length > 0) onChange(moves.slice(0, -1))
  }

  const clear = () => onChange([])

  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>Movimentos ({moves.length}/{maxMoves})</span>
      <div className={styles.buttons}>
        <button type="button" className={`${styles.btn} ${styles.up}`} onClick={() => addMove('UP')} disabled={!canAdd} aria-label="Mover para cima">⬆️</button>
        <button type="button" className={`${styles.btn} ${styles.left}`} onClick={() => addMove('LEFT')} disabled={!canAdd} aria-label="Mover para esquerda">⬅️</button>
        <button type="button" className={`${styles.btn} ${styles.right}`} onClick={() => addMove('RIGHT')} disabled={!canAdd} aria-label="Mover para direita">➡️</button>
        <button type="button" className={`${styles.btn} ${styles.down}`} onClick={() => addMove('DOWN')} disabled={!canAdd} aria-label="Mover para baixo">⬇️</button>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.controlBtn} onClick={undo} disabled={moves.length === 0}>Desfazer</button>
        <button type="button" className={styles.controlBtn} onClick={clear} disabled={moves.length === 0}>Limpar</button>
      </div>
    </div>
  )
}
