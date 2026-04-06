# Data Model — 001-gridlock-frontend-app

**Feature**: The Gridlock Arena of Mythos — Frontend  
**Date**: 2026-04-06  
**Source of truth**: `docs/arquitetura-api.md` (Pydantic schemas)

> Constitution I: TypeScript interfaces MUST be derived from the Pydantic schemas
> defined in the API architecture document.

---

## Entities

### User

Represents a registered player.

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Unique user ID |
| `username` | `string` | Unique display name |
| `email` | `string` | Unique email address |
| `is_active` | `boolean` | Account active status |
| `created_at` | `string` (ISO 8601) | Registration timestamp |

**Relationships**: Owns Creatures and Arenas.

### Creature

Customizable battle unit owned by a player.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `number` | | Unique creature ID |
| `name` | `string` | Non-empty | Display name |
| `start_row` | `number` | 0–4 | Initial row position on grid |
| `start_col` | `number` | 0–4 | Initial column position on grid |
| `power` | `number` | 1–10 (positive integer) | Battle strength |
| `icon` | `string` | Emoji character | Visual representation |
| `owner_id` | `number` | | ID of owning user |
| `created_at` | `string` (ISO 8601) | | Creation timestamp |

**Relationships**: Belongs to a User. Can participate in multiple Arenas.

**Validation rules**:
- `power` must be ≥ 1 (API rejects ≤ 0)
- `start_row`, `start_col` must be within 0–4 (5×5 grid boundaries)
- `name` must be non-empty string
- `icon` must be a valid emoji from the predefined set

### Arena

A battle session on the 5×5 grid.

| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `id` | `number` | | Unique arena ID |
| `name` | `string` | | Display name |
| `grid_size` | `number` | Always 5 | Grid dimensions (fixed) |
| `status` | `string` | `"pending"` \| `"running"` \| `"finished"` | Arena lifecycle state |
| `owner_id` | `number` | | ID of owning user |
| `created_at` | `string` (ISO 8601) | | Creation timestamp |

**Relationships**: Belongs to a User. Contains ArenaParticipants.

**State transitions**:
```
pending ──(simulate/next-round)──→ running ──(final round)──→ finished
```
- `pending`: Participants can be added. Simulation not yet started.
- `running`: Simulation in progress. No new participants.
- `finished`: All rounds complete. Read-only.

### ArenaParticipant

A creature assigned to a specific arena with movement orders.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | `number` | | Participant entry ID |
| `arena_id` | `number` | | Parent arena |
| `creature_id` | `number` | | Linked creature |
| `creature_name` | `string` | | Denormalized name (from creature) |
| `creature_icon` | `string` | | Denormalized icon (from creature) |
| `moves` | `MoveDirection[]` | 1–3 items | Ordered movement sequence |
| `current_row` | `number` | 0–4 | Current row position |
| `current_col` | `number` | 0–4 | Current column position |
| `score` | `number` | ≥ 0 | Accumulated battle score |
| `is_alive` | `boolean` | | Whether creature survived |

**Validation rules**:
- `moves` must contain 1–3 items, each being `"UP"`, `"DOWN"`, `"LEFT"`, or `"RIGHT"`
- Only addable when arena status is `pending`
- Unique per (arena_id, creature_id) — API returns 409 on duplicate

### MoveDirection (enum)

```
"UP" | "DOWN" | "LEFT" | "RIGHT"
```

Direction mapping for grid movement:
- UP: row - 1
- DOWN: row + 1
- LEFT: col - 1
- RIGHT: col + 1

### RoundResult

Result of a single simulation round.

| Field | Type | Description |
|-------|------|-------------|
| `round_number` | `number` | 1-indexed round identifier |
| `movements` | `Movement[]` | All creature movements in this round |
| `battles` | `BattleEvent[]` | Battles that occurred (may be empty) |
| `board` | `string[][]` | 5×5 grid state after this round |

### Movement

A single creature's movement within a round.

| Field | Type | Description |
|-------|------|-------------|
| `creature` | `string` | Creature name |
| `icon` | `string` | Creature emoji |
| `from` | `[number, number]` | [row, col] before movement |
| `to` | `[number, number]` | [row, col] after movement |

### BattleEvent

A battle occurring when multiple creatures land on the same cell.

| Field | Type | Description |
|-------|------|-------------|
| `cell` | `[number, number]` | [row, col] where battle occurred |
| `winner` | `BattleWinner` | Winning creature (if any) |
| `defeated` | `DefeatedCreature[]` | List of defeated creatures |

### BattleWinner

| Field | Type | Description |
|-------|------|-------------|
| `creature` | `string` | Winner name |
| `icon` | `string` | Winner emoji |
| `power` | `number` | Winner's power level |
| `points_earned` | `number` | Points gained from this battle |

### DefeatedCreature

| Field | Type | Description |
|-------|------|-------------|
| `creature` | `string` | Defeated creature name |
| `icon` | `string` | Defeated creature emoji |
| `power` | `number` | Defeated creature's power |

### SimulationResult

Complete simulation output from `POST /arenas/{id}/simulate`.

| Field | Type | Description |
|-------|------|-------------|
| `arena_id` | `number` | Arena identifier |
| `status` | `string` | `"finished"` after complete simulation |
| `rounds` | `RoundResult[]` | All rounds in order |
| `final_scores` | `ScoreEntry[]` | Final ranking |

### ScoreEntry

| Field | Type | Description |
|-------|------|-------------|
| `creature` | `string` | Creature name |
| `icon` | `string` | Creature emoji |
| `score` | `number` | Total accumulated score |

### ScoresResponse

From `GET /arenas/{id}/scores`.

| Field | Type | Description |
|-------|------|-------------|
| `arena_id` | `number` | Arena identifier |
| `arena_name` | `string` | Arena display name |
| `status` | `string` | Arena status |
| `scores` | `RankedScore[]` | Scores with ranking |

### RankedScore

| Field | Type | Description |
|-------|------|-------------|
| `rank` | `number` | Position in ranking |
| `creature` | `string` | Creature name |
| `icon` | `string` | Creature emoji |
| `score` | `number` | Total score |
| `is_alive` | `boolean` | Survival status |

### RoundsHistory

From `GET /arenas/{id}/rounds`.

| Field | Type | Description |
|-------|------|-------------|
| `arena_id` | `number` | Arena identifier |
| `total_rounds` | `number` | Total rounds played |
| `rounds` | `RoundSummary[]` | Summary per round |

### RoundSummary

| Field | Type | Description |
|-------|------|-------------|
| `round_number` | `number` | Round identifier |
| `events_summary` | `string` | Human-readable description |
| `created_at` | `string` (ISO 8601) | Round execution timestamp |

### Paginated\<T\> (generic wrapper)

Used by `GET /creatures` and `GET /arenas`.

| Field | Type | Description |
|-------|------|-------------|
| `items` | `T[]` | Page of results |
| `total` | `number` | Total items across all pages |
| `page` | `number` | Current page number |
| `size` | `number` | Items per page |

---

## Request DTOs

### RegisterRequest

| Field | Type | Constraints |
|-------|------|-------------|
| `username` | `string` | Non-empty, unique |
| `email` | `string` | Valid email, unique |
| `password` | `string` | Min 8 characters |

### LoginRequest

| Field | Type | Constraints |
|-------|------|-------------|
| `email` | `string` | Valid email |
| `password` | `string` | Non-empty |

### AuthResponse

| Field | Type | Description |
|-------|------|-------------|
| `access_token` | `string` | JWT token string |
| `token_type` | `string` | `"bearer"` |
| `expires_in` | `number` | Token lifetime in seconds |

### CreatureCreate

| Field | Type | Constraints |
|-------|------|-------------|
| `name` | `string` | Non-empty |
| `start_row` | `number` | 0–4 |
| `start_col` | `number` | 0–4 |
| `power` | `number` | 1–10 |
| `icon` | `string` | Valid emoji |

### CreatureUpdate

Same fields as `CreatureCreate` (full replace via PUT).

### ArenaCreate

| Field | Type | Constraints |
|-------|------|-------------|
| `name` | `string` | Non-empty |

### AddParticipantRequest

| Field | Type | Constraints |
|-------|------|-------------|
| `creature_id` | `number` | Must exist and belong to user |
| `moves` | `MoveDirection[]` | 1–3 valid directions |

---

## Entity Relationship Diagram

```
User (1) ──────< (N) Creature
  │                      │
  │                      │ (via creature_id)
  │                      ▼
  └──────< (N) Arena ──< (N) ArenaParticipant
                │
                └──< (N) BattleRound (rounds / events / board_state)
```

- A User owns many Creatures and many Arenas
- An Arena contains many ArenaParticipants
- Each ArenaParticipant references one Creature
- An Arena produces many BattleRounds (via simulation)
- Creature-to-Arena is many-to-many through ArenaParticipant
