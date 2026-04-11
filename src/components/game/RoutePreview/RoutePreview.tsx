import type { MoveDirection } from '@/types/arena'
import { calculateRoute } from '@/utils/grid'
import styles from './RoutePreview.module.css'

interface RoutePreviewProps {
  startX: number
  startY: number
  moves: MoveDirection[]
  cellSize?: number
  gap?: number
}

export function RoutePreview({ startX, startY, moves, cellSize = 64, gap = 4 }: RoutePreviewProps) {
  const route = calculateRoute(startX, startY, moves)

  return (
    <div className={styles.route}>
      {route.map((pos, i) => (
        <span
          key={i}
          className={styles.dot}
          style={{
            left: `${pos.x * (cellSize + gap) + cellSize / 2}px`,
            top: `${pos.y * (cellSize + gap) + cellSize / 2}px`,
            opacity: 0.3 + (i / route.length) * 0.7,
          }}
        />
      ))}
    </div>
  )
}
