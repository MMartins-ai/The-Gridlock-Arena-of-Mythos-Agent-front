import type { MoveDirection } from '@/types/arena'

const GRID_SIZE = 5

export function isWithinBounds(x: number, y: number): boolean {
  return x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE
}

const DIRECTION_DELTAS: Record<MoveDirection, [number, number]> = {
  UP: [0, -1],
  DOWN: [0, 1],
  LEFT: [-1, 0],
  RIGHT: [1, 0],
}

export function calculateRoute(
  startX: number,
  startY: number,
  moves: MoveDirection[],
): Array<{ x: number; y: number }> {
  const route: Array<{ x: number; y: number }> = [{ x: startX, y: startY }]
  let x = startX
  let y = startY

  for (const move of moves) {
    const [dx, dy] = DIRECTION_DELTAS[move]
    const nx = x + dx
    const ny = y + dy
    if (isWithinBounds(nx, ny)) {
      x = nx
      y = ny
    }
    route.push({ x, y })
  }

  return route
}
