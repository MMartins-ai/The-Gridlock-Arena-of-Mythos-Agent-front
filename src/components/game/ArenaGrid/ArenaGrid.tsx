import type { ArenaParticipant } from '@/types/arena'
import styles from './ArenaGrid.module.css'

interface BoardCell {
  x: number
  y: number
  creatures: Array<{ icon: string; name: string }>
}

interface ArenaGridProps {
  participants: ArenaParticipant[]
  board?: Array<Array<string | null>>
  battleCells?: Array<{ x: number; y: number }>
  children?: React.ReactNode
}

export function ArenaGrid({ participants, board, battleCells = [], children }: ArenaGridProps) {
  const cells: BoardCell[][] = Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 5 }, (_, x) => ({ x, y, creatures: [] })),
  )

  if (board) {
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const icon = board[y]?.[x]
        if (icon && icon !== '⬜️') {
          cells[y][x].creatures.push({ icon, name: icon })
        }
      }
    }
  } else {
    for (const p of participants) {
      const x = p.current_col
      const y = p.current_row
      if (x >= 0 && x < 5 && y >= 0 && y < 5) {
        cells[y][x].creatures.push({ icon: p.creature_icon, name: p.creature_name })
      }
    }
  }

  const isBattle = (x: number, y: number) =>
    battleCells.some((c) => c.x === x && c.y === y)

  return (
    <div className={styles.wrapper}>
      <div className={styles.grid} role="grid" aria-label="Arena 5x5">
        {cells.flat().map((cell) => (
          <div
            key={`${cell.x}-${cell.y}`}
            className={`${styles.cell} ${isBattle(cell.x, cell.y) ? styles.battle : ''}`}
            role="gridcell"
            aria-label={
              cell.creatures.length > 0
                ? `(${cell.x},${cell.y}): ${cell.creatures.map((c) => c.name).join(', ')}`
                : `(${cell.x},${cell.y}): vazio`
            }
          >
            {cell.creatures.map((c, i) => (
              <span key={i}>{c.icon}</span>
            ))}
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
