export interface ValidationError {
  field: string
  message: string
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email é obrigatório'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Email inválido'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Senha é obrigatória'
  if (password.length < 8) return 'Senha deve ter no mínimo 8 caracteres'
  return null
}

export function validateUsername(username: string): string | null {
  if (!username.trim()) return 'Nome de usuário é obrigatório'
  return null
}

export function validateCreatureName(name: string): string | null {
  if (!name.trim()) return 'Nome da criatura é obrigatório'
  return null
}

export function validatePower(power: number): string | null {
  if (!Number.isInteger(power) || power < 1 || power > 10)
    return 'Poder deve ser entre 1 e 10'
  return null
}

export function validatePosition(row: number, col: number): string | null {
  if (
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    row < 0 ||
    row > 4 ||
    col < 0 ||
    col > 4
  )
    return 'Posição deve estar no grid 5×5 (0–4)'
  return null
}

const VALID_MOVES = ['UP', 'DOWN', 'LEFT', 'RIGHT'] as const

export function validateMoves(moves: string[]): string | null {
  if (!moves.length) return 'Adicione pelo menos 1 movimento'
  if (moves.length > 3) return 'Máximo de 3 movimentos'
  for (const m of moves) {
    if (!VALID_MOVES.includes(m as (typeof VALID_MOVES)[number]))
      return `Movimento inválido: ${m}`
  }
  return null
}

export function validateArenaName(name: string): string | null {
  if (!name.trim()) return 'Nome da arena é obrigatório'
  return null
}
