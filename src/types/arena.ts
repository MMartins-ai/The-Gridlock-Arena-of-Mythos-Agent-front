export type MoveDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

export interface Arena {
  id: number
  name: string
  grid_size: number
  status: 'pending' | 'running' | 'finished'
  owner_id: number
  created_at: string
}

export interface ArenaParticipant {
  id: number
  arena_id: number
  creature_id: number
  creature_name: string
  creature_icon: string
  moves: MoveDirection[]
  current_row: number
  current_col: number
  score: number
  is_alive: boolean
}

export interface ArenaDetail extends Arena {
  participants: ArenaParticipant[]
  board: string[][]
}

export interface ArenaCreate {
  name: string
}

export interface AddParticipantRequest {
  creature_id: number
  moves: MoveDirection[]
}
