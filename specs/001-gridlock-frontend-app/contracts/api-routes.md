# API Routes Contract — Frontend Consumption

**Feature**: 001-gridlock-frontend-app  
**Source**: `docs/arquitetura-api.md` Section 9  
**Date**: 2026-04-06

> Constitution I: API calls MUST target only the endpoints listed below.
> Any deviation requires a constitution amendment.

---

## Base URL

Read from environment variable: `VITE_API_BASE_URL`  
Default development value: `http://localhost:8000`

---

## Public Endpoints (no JWT required)

### Authentication

| Method | Path | Request Body | Success | Response Body | Used By |
|--------|------|-------------|---------|---------------|---------|
| `POST` | `/auth/register` | `RegisterRequest` | `201` | `User` | RegisterPage |
| `POST` | `/auth/login` | `LoginRequest` | `200` | `AuthResponse` | LoginPage, auto-login after register |

**Error responses:**

| Endpoint | Status | Condition | Frontend Handling |
|----------|--------|-----------|-------------------|
| `/auth/register` | `409` | Username or email already exists | Inline error on duplicated field |
| `/auth/register` | `422` | Missing or invalid fields | Inline field validation errors |
| `/auth/login` | `401` | Invalid credentials | "Email ou senha incorretos" (generic) |
| `/auth/login` | `422` | Missing fields | Inline field validation errors |

### Health

| Method | Path | Success | Response Body | Used By |
|--------|------|---------|---------------|---------|
| `GET` | `/health` | `200` | `{ status, database, version }` | Optional API status indicator |

---

## Protected Endpoints (JWT Bearer required)

> All requests MUST include `Authorization: Bearer <token>`.  
> Any `401` response MUST trigger: clear token → redirect to `/`.

### Creatures

| Method | Path | Request Body | Success | Response Body | Used By |
|--------|------|-------------|---------|---------------|---------|
| `GET` | `/creatures?page={n}&size={s}` | — | `200` | `Paginated<Creature>` | CreaturesPage |
| `POST` | `/creatures` | `CreatureCreate` | `201` | `Creature` | CreatureFormPage (create) |
| `GET` | `/creatures/{id}` | — | `200` | `Creature` | CreatureFormPage (edit, load) |
| `PUT` | `/creatures/{id}` | `CreatureUpdate` | `200` | `Creature` | CreatureFormPage (edit, save) |
| `DELETE` | `/creatures/{id}` | — | `204` | — | CreaturesPage (delete action) |

**Error responses:**

| Status | Condition | Frontend Handling |
|--------|-----------|-------------------|
| `401` | Token absent or expired | Global: clear token, redirect login |
| `403` | Creature belongs to another user | "Acesso negado" message |
| `404` | Creature not found | "Criatura não encontrada" + redirect to list |
| `422` | Invalid data (power ≤ 0, position OOB) | Inline field errors |

### Arenas

| Method | Path | Request Body | Success | Response Body | Used By |
|--------|------|-------------|---------|---------------|---------|
| `GET` | `/arenas?page={n}&size={s}` | — | `200` | `Paginated<Arena>` | ArenasPage |
| `POST` | `/arenas` | `ArenaCreate` | `201` | `ArenaDetail` | ArenaNewPage |
| `GET` | `/arenas/{id}` | — | `200` | `ArenaDetail` (with participants + board) | ArenaDetailPage |
| `DELETE` | `/arenas/{id}` | — | `204` | — | ArenasPage (delete action) |

### Participants

| Method | Path | Request Body | Success | Response Body | Used By |
|--------|------|-------------|---------|---------------|---------|
| `POST` | `/arenas/{id}/participants` | `AddParticipantRequest` | `201` | `ArenaParticipant` | ArenaDetailPage (pending) |

**Error responses:**

| Status | Condition | Frontend Handling |
|--------|-----------|-------------------|
| `400` | Arena not in `pending` status | "Arena já iniciada/finalizada" |
| `404` | Arena or creature not found | "Não encontrado" message |
| `409` | Creature already in arena | "Criatura já adicionada à arena" |
| `422` | Invalid moves (not UP/DOWN/LEFT/RIGHT) | Inline form error |

### Battle Simulation

| Method | Path | Request Body | Success | Response Body | Used By |
|--------|------|-------------|---------|---------------|---------|
| `POST` | `/arenas/{id}/simulate` | — | `200` | `SimulationResult` | ArenaDetailPage (full sim) |
| `POST` | `/arenas/{id}/next-round` | — | `200` | `RoundResult + board + arena_status` | ArenaDetailPage (step-by-step) |
| `GET` | `/arenas/{id}/scores` | — | `200` | `ScoresResponse` | ArenaDetailPage (finished) |
| `GET` | `/arenas/{id}/rounds` | — | `200` | `RoundsHistory` | ArenaDetailPage (history) |

**Error responses:**

| Status | Condition | Frontend Handling |
|--------|-----------|-------------------|
| `400` | Arena already finished or no participants | "Arena já finalizada" or "Adicione participantes" |
| `404` | Arena not found | "Arena não encontrada" + redirect to list |

---

## Request/Response Type Summary

| Type | Used In | Direction |
|------|---------|-----------|
| `RegisterRequest` | `POST /auth/register` | Request |
| `LoginRequest` | `POST /auth/login` | Request |
| `AuthResponse` | `POST /auth/login` | Response |
| `User` | `POST /auth/register`, auth context | Response |
| `Creature` | All `/creatures` endpoints | Response |
| `CreatureCreate` | `POST /creatures` | Request |
| `CreatureUpdate` | `PUT /creatures/{id}` | Request |
| `Arena` | `GET /arenas` list items | Response |
| `ArenaDetail` | `GET /arenas/{id}`, `POST /arenas` | Response |
| `ArenaCreate` | `POST /arenas` | Request |
| `ArenaParticipant` | `POST /arenas/{id}/participants` | Response |
| `AddParticipantRequest` | `POST /arenas/{id}/participants` | Request |
| `SimulationResult` | `POST /arenas/{id}/simulate` | Response |
| `RoundResult` | Within `SimulationResult`, `POST /next-round` | Response |
| `ScoresResponse` | `GET /arenas/{id}/scores` | Response |
| `RoundsHistory` | `GET /arenas/{id}/rounds` | Response |
| `Paginated<T>` | `GET /creatures`, `GET /arenas` | Response |

---

## Frontend Route ↔ API Endpoint Mapping

| Frontend Route | API Endpoints Consumed |
|----------------|----------------------|
| `/` (Login) | `POST /auth/login` |
| `/register` | `POST /auth/register`, `POST /auth/login` |
| `/dashboard` | `GET /creatures?page=1&size=1`, `GET /arenas?page=1&size=1` |
| `/creatures` | `GET /creatures`, `DELETE /creatures/{id}` |
| `/creatures/new` | `POST /creatures` |
| `/creatures/:id/edit` | `GET /creatures/{id}`, `PUT /creatures/{id}` |
| `/arenas` | `GET /arenas`, `DELETE /arenas/{id}` |
| `/arenas/new` | `POST /arenas` |
| `/arenas/:id` | `GET /arenas/{id}`, `POST /arenas/{id}/participants`, `POST /arenas/{id}/simulate`, `POST /arenas/{id}/next-round`, `GET /arenas/{id}/scores`, `GET /arenas/{id}/rounds` |
