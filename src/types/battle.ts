export interface Movement {
  creature: string
  icon: string
  from: [number, number]
  to: [number, number]
}

export interface BattleWinner {
  creature: string
  icon: string
  power: number
  points_earned: number
}

export interface DefeatedCreature {
  creature: string
  icon: string
  power: number
}

export interface BattleEvent {
  cell: [number, number]
  winner: BattleWinner
  defeated: DefeatedCreature[]
}

export interface RoundResult {
  round_number: number
  movements: Movement[]
  battles: BattleEvent[]
  board: string[][]
}

export interface ScoreEntry {
  creature: string
  icon: string
  score: number
}

export interface SimulationResult {
  arena_id: number
  status: string
  rounds: RoundResult[]
  final_scores: ScoreEntry[]
}

export interface RankedScore {
  rank: number
  creature: string
  icon: string
  score: number
  is_alive: boolean
}

export interface ScoresResponse {
  arena_id: number
  arena_name: string
  status: string
  scores: RankedScore[]
}

export interface RoundSummary {
  round_number: number
  events_summary: string
  created_at: string
}

export interface RoundsHistory {
  arena_id: number
  total_rounds: number
  rounds: RoundSummary[]
}
