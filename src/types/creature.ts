export interface Creature {
  id: number
  name: string
  start_row: number
  start_col: number
  power: number
  icon: string
  owner_id: number
  created_at: string
}

export interface CreatureCreate {
  name: string
  start_row: number
  start_col: number
  power: number
  icon: string
}

export interface CreatureUpdate {
  name: string
  start_row: number
  start_col: number
  power: number
  icon: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  size: number
}
