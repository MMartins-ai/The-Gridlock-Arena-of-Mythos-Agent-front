# Implementation Plan: The Gridlock Arena of Mythos — Frontend

**Branch**: `001-gridlock-frontend-app` | **Date**: 2026-04-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-gridlock-frontend-app/spec.md`

## Summary

Build a React + TypeScript single-page application that consumes the existing Gridlock Arena of Mythos REST API (FastAPI + MySQL + JWT). The frontend implements the full gameplay loop: register/login, CRUD creatures, set up arenas with participants and movement sequences, run battle simulations with visual step-by-step playback on a 5×5 grid, and display final rankings. The backend API is already complete and deployed — this project creates **only** the frontend client.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode enabled)  
**Primary Dependencies**: React 18+, Vite (build), CSS Modules (styling), native `fetch` (HTTP)  
**Storage**: N/A — all persistence via the existing REST API; JWT token stored in-memory only  
**Testing**: Vitest + React Testing Library (unit/integration), Playwright (E2E)  
**Target Platform**: Modern desktop browsers (Chrome, Firefox, Safari, Edge — latest 2 versions)  
**Project Type**: Single-page web application (SPA)  
**Performance Goals**: Lighthouse ≥ 90 (desktop); TTI < 3s on broadband ≥ 10 Mbps  
**Constraints**: Bundle chunks ≤ 250 kB uncompressed; no unjustified third-party deps; `prefers-reduced-motion` respected  
**Scale/Scope**: ~9 routes, ~20 components, 17 API endpoints consumed, single-player only

## Constitution Check (Pre-Design)

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status | Evidence |
|-----------|------|--------|----------|
| I — API Contract First | TypeScript types derived from API schema; no undocumented endpoint calls | ✅ PASS | All 17 endpoints from `docs/arquitetura-api.md` Section 9 are mapped in FR-001 through FR-024. Types will be derived from Pydantic schemas before any component is built. |
| II — Secure Token Handling | Token stored in memory only; `401` triggers logout + redirect | ✅ PASS | FR-003: token stored in module-level variable. FR-004: 401 → clear token → redirect to login. No localStorage/sessionStorage. |
| III — Component-Driven | No business logic inside presentational components; hooks/services isolated | ✅ PASS | Architecture uses `components/ui/` (primitives), `components/game/` (domain), `hooks/` (data fetching), `services/` (API calls). Presentational components receive typed props only. |
| IV — Test-First | RED phase confirmed before implementation; coverage ≥ 80% on services/utils | ✅ PASS | Spec requires TDD workflow. Coverage target on `src/services/` and `src/utils/` ≥ 80%. Vitest + RTL for unit, Playwright for E2E. |
| V — Simplicity & Performance | Lighthouse ≥ 90; no unjustified deps; bundle chunks ≤ 250 kB | ✅ PASS | Only React, Vite, CSS Modules, native fetch. No UI library, no state management library, no animation library. Route-based code splitting via React.lazy. |

**Gate result: ALL PASS — proceed to Phase 0.**

## Project Structure

### Documentation (this feature)

```text
specs/001-gridlock-frontend-app/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api-routes.md    # Frontend-consumed API routes reference
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── main.tsx                        # React entry point
├── App.tsx                         # Router setup, auth provider
├── vite-env.d.ts                   # Vite env types
│
├── types/                          # TypeScript interfaces from API schemas
│   ├── auth.ts                     # LoginRequest, RegisterRequest, AuthResponse, User
│   ├── creature.ts                 # Creature, CreatureCreate, CreatureUpdate, PaginatedCreatures
│   ├── arena.ts                    # Arena, ArenaCreate, ArenaDetail, ArenaParticipant
│   └── battle.ts                   # SimulationResult, RoundResult, BattleEvent, ScoreEntry
│
├── services/                       # Thin typed wrappers around fetch — no business logic
│   ├── api-client.ts               # Base fetch wrapper (auth header injection, 401 handling)
│   ├── auth-service.ts             # register, login
│   ├── creature-service.ts         # CRUD creatures
│   ├── arena-service.ts            # CRUD arenas, add participants
│   └── battle-service.ts           # simulate, next-round, scores, rounds
│
├── hooks/                          # Custom hooks — bridge between services and components
│   ├── useAuth.ts                  # Token state, login/register/logout, auth context
│   ├── useCreatures.ts             # Fetch/create/update/delete creatures
│   ├── useArena.ts                 # Fetch arena detail, create, delete
│   ├── useParticipants.ts          # Add participant to arena
│   ├── useSimulation.ts            # Run simulation, manage round playback state
│   └── useScores.ts                # Fetch scores and rounds history
│
├── contexts/                       # React context providers
│   └── AuthContext.tsx              # Auth state (token in memory, user info)
│
├── components/
│   ├── ui/                         # Shared UI primitives (no business logic)
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   └── Button.module.css
│   │   ├── Input/
│   │   ├── Select/
│   │   ├── Slider/
│   │   ├── Modal/
│   │   ├── Badge/
│   │   ├── Toast/
│   │   ├── Pagination/
│   │   └── EmojiPicker/
│   │
│   ├── game/                       # Domain components (typed props, no API calls)
│   │   ├── ArenaGrid/              # 5×5 grid renderer (central component)
│   │   ├── CreatureCard/           # Creature display card
│   │   ├── CreatureForm/           # Create/edit creature form
│   │   ├── MoveSelector/           # Directional buttons ⬆️⬇️⬅️➡️
│   │   ├── MoveSequence/           # Display move sequence [→][↓][→]
│   │   ├── RoutePreview/           # Route lines overlay on grid
│   │   ├── BattleLog/              # Event log per round
│   │   ├── Scoreboard/             # Live/final scoreboard
│   │   ├── PlaybackControls/       # ⏮⏪⏸▶️⏩⏭
│   │   └── ResultsTable/           # Final ranking with breakdown
│   │
│   └── layout/
│       ├── Header/                 # Nav: logo, links, logout
│       ├── ProtectedRoute/         # JWT check wrapper
│       └── PageLayout/             # Common page shell
│
├── pages/                          # Route-level components (React.lazy for code splitting)
│   ├── LoginPage/
│   ├── RegisterPage/
│   ├── DashboardPage/
│   ├── CreaturesPage/
│   ├── CreatureFormPage/
│   ├── ArenasPage/
│   ├── ArenaNewPage/
│   └── ArenaDetailPage/            # Handles pending/running/finished sub-states
│
├── utils/                          # Pure utility functions
│   ├── grid.ts                     # Grid coordinate helpers, route calculation
│   ├── validation.ts               # Form validation rules
│   └── format.ts                   # Score formatting, date formatting
│
└── styles/
    ├── global.css                  # CSS reset, variables, token definitions
    └── tokens.css                  # Design tokens (colors, spacing, typography)

tests/
├── unit/                           # Vitest — services, hooks, utils
│   ├── services/
│   ├── hooks/
│   └── utils/
├── integration/                    # Vitest + RTL — component integration
│   ├── auth-flow.test.tsx
│   ├── creature-crud.test.tsx
│   ├── arena-setup.test.tsx
│   └── simulation.test.tsx
└── e2e/                            # Playwright — full user journeys
    ├── register-login.spec.ts
    ├── creature-management.spec.ts
    ├── arena-battle.spec.ts
    └── results-replay.spec.ts
```

**Structure Decision**: Single SPA project at repository root. No backend code — the API is external. Structure follows Constitution III with `components/ui/` for primitives, `components/game/` for domain components, `hooks/` for data fetching, and `services/` for API wrappers. Pages use `React.lazy` for route-based code splitting (Constitution V — chunks ≤ 250 kB).

## Constitution Check (Post-Design)

*Re-evaluation after Phase 1 design artifacts are complete.*

| Principle | Gate | Status | Evidence |
|-----------|------|--------|----------|
| I — API Contract First | TypeScript types derived from API schema; no undocumented endpoint calls | ✅ PASS | `data-model.md` defines all 21 TypeScript interfaces derived 1:1 from Pydantic schemas. `contracts/api-routes.md` maps all 17 endpoints with request/response types. No undocumented endpoints referenced. |
| II — Secure Token Handling | Token stored in memory only; `401` triggers logout + redirect | ✅ PASS | `research.md` R-002 specifies module-level closure in `api-client.ts`. `contracts/api-routes.md` documents global 401 → clear token → redirect rule. No localStorage/sessionStorage anywhere in design. |
| III — Component-Driven | No business logic inside presentational components; hooks/services isolated | ✅ PASS | Project structure enforces: `services/` (API calls) → `hooks/` (state bridges) → `components/` (presentation). `components/ui/` has zero domain awareness. `components/game/` receives typed props only. |
| IV — Test-First | RED phase confirmed before implementation; coverage ≥ 80% on services/utils | ✅ PASS | `quickstart.md` documents `npm run test` and `npm run test:ci` (with coverage). Test directory structure covers unit (services, hooks, utils), integration (RTL flows), and E2E (Playwright journeys). |
| V — Simplicity & Performance | Lighthouse ≥ 90; no unjustified deps; bundle chunks ≤ 250 kB | ✅ PASS | Zero third-party deps beyond React/Vite core. Route-based code splitting via `React.lazy`. CSS transitions for animation. Custom validation (no form library). `quickstart.md` confirms build + preview workflow. |

**Post-design gate result: ALL PASS — proceed to Phase 2 (task generation).**

## Complexity Tracking

No constitution violations detected — table left empty intentionally.
