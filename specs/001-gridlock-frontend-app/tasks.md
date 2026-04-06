# Tasks: The Gridlock Arena of Mythos — Frontend

**Input**: Design documents from `/specs/001-gridlock-frontend-app/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api-routes.md, quickstart.md

**Tests**: Included — Constitution IV mandates TDD (RED phase before implementation, coverage ≥ 80% on services/utils).

**Organization**: Tasks are grouped by user story (P1–P5 from spec.md) to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Path Conventions

- Single SPA at repository root: `src/`, `tests/`
- Types: `src/types/`
- Services: `src/services/`
- Hooks: `src/hooks/`
- Contexts: `src/contexts/`
- Components: `src/components/{ui,game,layout}/`
- Pages: `src/pages/`
- Utils: `src/utils/`
- Styles: `src/styles/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, tooling configuration, and directory scaffold

- [ ] T001 Initialize Vite project with React + TypeScript template, configure package.json scripts (dev, build, preview, test, test:ci, test:e2e, lint, format) in project root
- [ ] T002 [P] Configure ESLint with TypeScript strict rules and Prettier integration in .eslintrc.cjs and .prettierrc
- [ ] T003 [P] Configure Vitest with React Testing Library and jsdom environment in vitest.config.ts
- [ ] T004 [P] Configure Playwright for E2E tests in playwright.config.ts
- [ ] T005 Create full directory structure per plan.md: src/{types,services,hooks,contexts,components/ui,components/game,components/layout,pages,utils,styles} and tests/{unit/services,unit/hooks,unit/utils,integration,e2e}

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Type Definitions (Constitution I — API Contract First)

- [ ] T006 [P] Define auth types (User, RegisterRequest, LoginRequest, AuthResponse) in src/types/auth.ts per data-model.md
- [ ] T007 [P] Define creature types (Creature, CreatureCreate, CreatureUpdate) and Paginated\<T\> generic in src/types/creature.ts per data-model.md
- [ ] T008 [P] Define arena types (Arena, ArenaCreate, ArenaDetail, ArenaParticipant, AddParticipantRequest, MoveDirection) in src/types/arena.ts per data-model.md
- [ ] T009 [P] Define battle types (SimulationResult, RoundResult, Movement, BattleEvent, BattleWinner, DefeatedCreature, ScoreEntry, ScoresResponse, RankedScore, RoundsHistory, RoundSummary) in src/types/battle.ts per data-model.md

### Styling Foundation

- [ ] T010 [P] Create design tokens (colors, spacing, typography, shadows, breakpoints) in src/styles/tokens.css
- [ ] T011 [P] Create global CSS reset, CSS custom properties import, and base element styles in src/styles/global.css

### Core Services & Context

- [ ] T012 Implement API client with generic apiFetch\<T\>, JWT token closure (setToken/clearToken), Authorization header injection, 401 global handler, and typed ApiError in src/services/api-client.ts (R-002, R-004)
- [ ] T013 Implement AuthContext provider with isAuthenticated, user, login, register, logout exposed via useAuthContext hook in src/contexts/AuthContext.tsx (depends on T012)

### Shared Utilities

- [ ] T014 [P] Implement form validation rules (email, password min 8, username non-empty, power 1–10, position 0–4, moves 1–3 items) in src/utils/validation.ts (R-006)

### Shared UI Primitives

- [ ] T015 [P] Implement Button component with variants (primary, secondary, danger), disabled state, and loading state in src/components/ui/Button/Button.tsx and Button.module.css
- [ ] T016 [P] Implement Input component with label, error message, and type variants (text, email, password, number) in src/components/ui/Input/Input.tsx and Input.module.css
- [ ] T017 [P] Implement Modal component with confirm/cancel actions and overlay in src/components/ui/Modal/Modal.tsx and Modal.module.css
- [ ] T018 [P] Implement Toast notification component with success/error variants and auto-dismiss in src/components/ui/Toast/Toast.tsx and Toast.module.css

### Layout Components

- [ ] T019 [P] Implement ProtectedRoute wrapper that checks AuthContext.isAuthenticated and redirects to "/" via Navigate in src/components/layout/ProtectedRoute/ProtectedRoute.tsx (R-007)
- [ ] T020 [P] Implement Header with logo, nav links (Dashboard, Criaturas, Arenas), and logout button in src/components/layout/Header/Header.tsx and Header.module.css
- [ ] T021 [P] Implement PageLayout shell (Header + main content area + Toast container) in src/components/layout/PageLayout/PageLayout.tsx and PageLayout.module.css

### Router Configuration

- [ ] T022 Configure createBrowserRouter with React.lazy page imports, Suspense fallback, ProtectedRoute wrapping, and AuthContext provider in src/main.tsx and src/App.tsx (R-001, R-005)

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Registro e Login (Priority: P1) 🎯 MVP

**Goal**: Player can register, log in, see dashboard, log out, and be redirected on token expiry

**Independent Test**: Register a new user → auto-login → see dashboard → logout → redirect to login. Re-login → dashboard. Expired token on any API call → redirect to login.

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution IV)**

- [ ] T023 [P] [US1] Write unit tests for auth-service (register returns User, login returns AuthResponse, error cases 401/409/422) in tests/unit/services/auth-service.test.ts
- [ ] T024 [P] [US1] Write unit tests for useAuth hook (login sets user, logout clears state, register + auto-login flow) in tests/unit/hooks/useAuth.test.ts

### Implementation for User Story 1

- [ ] T025 [US1] Implement auth-service with register(data) and login(data) calling apiFetch in src/services/auth-service.ts
- [ ] T026 [US1] Implement useAuth hook wrapping auth-service + AuthContext (login, register with auto-login, logout) in src/hooks/useAuth.ts
- [ ] T027 [P] [US1] Implement LoginPage with email/password form, client-side validation, API error display (401 generic message), and register link in src/pages/LoginPage/LoginPage.tsx and LoginPage.module.css
- [ ] T028 [P] [US1] Implement RegisterPage with username/email/password form, client-side validation, API error display (409 field-specific), and auto-login on success in src/pages/RegisterPage/RegisterPage.tsx and RegisterPage.module.css
- [ ] T029 [US1] Implement DashboardPage with creature count, arena count summaries (GET /creatures?page=1&size=1, GET /arenas?page=1&size=1), and quick-action links in src/pages/DashboardPage/DashboardPage.tsx and DashboardPage.module.css
- [ ] T030 [US1] Write integration test for full auth flow (register → auto-login → dashboard → logout → redirect → re-login → 401 redirect) in tests/integration/auth-flow.test.tsx

**Checkpoint**: User Story 1 fully functional — player can register, login, see dashboard, logout. MVP deliverable.

---

## Phase 4: User Story 2 — Gerenciamento de Criaturas (Priority: P2)

**Goal**: Player can create, list (paginated), edit, and delete creatures with visual position selection on a 5×5 mini-grid

**Independent Test**: Create a creature with name, emoji, power, position → appears in list → edit power → verify update → delete → verify removed. Pagination works with 10+ creatures. Empty state shown when zero.

**Depends on**: Phase 2 (Foundational) complete. Independent from US1 at code level (both need auth only).

### Tests for User Story 2

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution IV)**

- [ ] T031 [P] [US2] Write unit tests for creature-service (list paginated, create, getById, update, delete, error cases 404/422) in tests/unit/services/creature-service.test.ts
- [ ] T032 [P] [US2] Write unit tests for useCreatures hook (fetch list, create, update, delete, pagination state) in tests/unit/hooks/useCreatures.test.ts

### Implementation for User Story 2

- [ ] T033 [US2] Implement creature-service with list(page,size), create(data), getById(id), update(id,data), remove(id) in src/services/creature-service.ts
- [ ] T034 [US2] Implement useCreatures hook with pagination state, CRUD operations, loading/error state in src/hooks/useCreatures.ts
- [ ] T035 [P] [US2] Implement Pagination component with page navigation and current page indicator in src/components/ui/Pagination/Pagination.tsx and Pagination.module.css
- [ ] T036 [P] [US2] Implement EmojiPicker component with predefined creature emoji set and selection state in src/components/ui/EmojiPicker/EmojiPicker.tsx and EmojiPicker.module.css
- [ ] T037 [P] [US2] Implement Slider component for power selection (1–10) with value label in src/components/ui/Slider/Slider.tsx and Slider.module.css
- [ ] T038 [P] [US2] Implement CreatureCard with icon, name, power badge, and position display in src/components/game/CreatureCard/CreatureCard.tsx and CreatureCard.module.css
- [ ] T039 [US2] Implement CreatureForm with name input, EmojiPicker, Slider for power, clickable 5×5 mini-grid for position, real-time preview, and client-side validation in src/components/game/CreatureForm/CreatureForm.tsx and CreatureForm.module.css
- [ ] T040 [US2] Implement CreaturesPage with creature list, Pagination, delete with Modal confirm, empty state CTA "Crie sua primeira criatura!" in src/pages/CreaturesPage/CreaturesPage.tsx and CreaturesPage.module.css
- [ ] T041 [US2] Implement CreatureFormPage for create mode (POST) and edit mode (GET + PUT) with routing param :id in src/pages/CreatureFormPage/CreatureFormPage.tsx and CreatureFormPage.module.css
- [ ] T042 [US2] Write integration test for creature CRUD flow (create → list → edit → delete → empty state) in tests/integration/creature-crud.test.tsx

**Checkpoint**: User Stories 1 AND 2 independently functional. Player can manage creatures.

---

## Phase 5: User Story 3 — Criação de Arena e Adição de Participantes (Priority: P3)

**Goal**: Player can create arenas, add creatures as participants with directional move sequences, see route previews on the grid, and manage arena lifecycle (pending state)

**Independent Test**: Create arena → add 2 creatures with moves → verify board state via GET /arenas/{id} → route previews visible → simulate button enabled. Arena with 0–1 participants: simulate disabled. Arena with status != pending: add participant disabled.

**Depends on**: US2 (creature-service for creature selection)

### Tests for User Story 3

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution IV)**

- [ ] T043 [P] [US3] Write unit tests for arena-service (list paginated, create, getById, delete, addParticipant, error cases 400/404/409) in tests/unit/services/arena-service.test.ts
- [ ] T044 [P] [US3] Write unit tests for useArena hook (fetch detail, create, delete) and useParticipants hook (add participant) in tests/unit/hooks/useArena.test.ts

### Implementation for User Story 3

- [ ] T045 [US3] Implement arena-service with list(page,size), create(data), getById(id), remove(id), addParticipant(arenaId,data) in src/services/arena-service.ts
- [ ] T046 [P] [US3] Implement useArena hook with detail fetch, create, delete, loading/error state in src/hooks/useArena.ts
- [ ] T047 [P] [US3] Implement useParticipants hook with addParticipant, creature selection state in src/hooks/useParticipants.ts
- [ ] T048 [P] [US3] Implement grid coordinate helpers (positionToIndex, indexToPosition, calculateRoute from position + moves, isWithinBounds) in src/utils/grid.ts
- [ ] T049 [P] [US3] Implement Badge component for arena status display (pending 🟡, running 🟢, finished 🏁) in src/components/ui/Badge/Badge.tsx and Badge.module.css
- [ ] T050 [P] [US3] Implement Select component for creature dropdown selection in src/components/ui/Select/Select.tsx and Select.module.css
- [ ] T051 [P] [US3] Implement MoveSelector component with directional buttons (⬆️⬇️⬅️➡️), max 3 moves, and clear/undo in src/components/game/MoveSelector/MoveSelector.tsx and MoveSelector.module.css
- [ ] T052 [P] [US3] Implement MoveSequence display component showing ordered move icons [→][↓][→] in src/components/game/MoveSequence/MoveSequence.tsx and MoveSequence.module.css
- [ ] T053 [P] [US3] Implement RoutePreview overlay drawing planned path lines on grid cells in src/components/game/RoutePreview/RoutePreview.tsx and RoutePreview.module.css
- [ ] T054 [US3] Implement ArenaGrid component (5×5 CSS Grid, renders creature icons at positions, supports RoutePreview overlay, pending state) in src/components/game/ArenaGrid/ArenaGrid.tsx and ArenaGrid.module.css (depends on T048, T053)
- [ ] T055 [US3] Implement ArenasPage with arena list, Pagination, status Badge, delete with Modal confirm, empty state CTA in src/pages/ArenasPage/ArenasPage.tsx and ArenasPage.module.css
- [ ] T056 [US3] Implement ArenaNewPage with name input and redirect to arena detail on creation in src/pages/ArenaNewPage/ArenaNewPage.tsx and ArenaNewPage.module.css
- [ ] T057 [US3] Implement ArenaDetailPage pending state: participant list, add-participant panel (Select creature, MoveSelector, MoveSequence preview, RoutePreview on grid), simulate button (disabled if < 2 participants), arena status guard in src/pages/ArenaDetailPage/ArenaDetailPage.tsx and ArenaDetailPage.module.css
- [ ] T058 [US3] Write integration test for arena setup flow (create arena → add 2 participants with moves → verify grid shows positions and routes → simulate button enabled) in tests/integration/arena-setup.test.tsx

**Checkpoint**: User Stories 1, 2, AND 3 independently functional. Player can set up full battle arena.

---

## Phase 6: User Story 4 — Simulação de Batalha com Visualização (Priority: P4)

**Goal**: Player runs full or step-by-step simulation with animated grid transitions, battle highlights, lateral event log, live scoreboard, and playback controls

**Independent Test**: Run full simulation → grid animates between rounds → battles highlighted → log shows events → scoreboard updates → status changes to finished. Step-by-step: each click advances one round. Playback: navigate freely between executed rounds.

**Depends on**: US3 (ArenaDetailPage pending state, ArenaGrid component)

### Tests for User Story 4

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution IV)**

- [ ] T059 [P] [US4] Write unit tests for battle-service (simulate returns SimulationResult, nextRound returns RoundResult, error cases 400/404) in tests/unit/services/battle-service.test.ts
- [ ] T060 [P] [US4] Write unit tests for useSimulation hook (full sim state, step-by-step state, playback navigation, auto-play interval) in tests/unit/hooks/useSimulation.test.ts

### Implementation for User Story 4

- [ ] T061 [US4] Implement battle-service with simulate(arenaId) and nextRound(arenaId) in src/services/battle-service.ts
- [ ] T062 [US4] Implement useSimulation hook with fullSimulation, stepByStep, round navigation (first/prev/next/last), auto-play with configurable speed (500ms–2000ms), and current round state in src/hooks/useSimulation.ts
- [ ] T063 [P] [US4] Add CSS transitions (opacity 0.3s, transform 0.3s) for creature movement and @keyframes pulse for battle cell highlight to ArenaGrid, with prefers-reduced-motion: duration 0s in src/components/game/ArenaGrid/ArenaGrid.module.css (R-003)
- [ ] T064 [P] [US4] Implement BattleLog component showing per-round events (movements, battles with winner/defeated/points, eliminations) in src/components/game/BattleLog/BattleLog.tsx and BattleLog.module.css
- [ ] T065 [P] [US4] Implement Scoreboard component with live creature scores, icons, and alive/eliminated status in src/components/game/Scoreboard/Scoreboard.tsx and Scoreboard.module.css
- [ ] T066 [P] [US4] Implement PlaybackControls with first, previous, pause, play, next, last buttons and speed slider in src/components/game/PlaybackControls/PlaybackControls.tsx and PlaybackControls.module.css
- [ ] T067 [US4] Extend ArenaDetailPage with running state: animated ArenaGrid transitions between rounds, BattleLog sidebar, Scoreboard panel, PlaybackControls bar, full-sim vs step-by-step toggle, auto-transition to finished on final round in src/pages/ArenaDetailPage/ArenaDetailPage.tsx
- [ ] T068 [US4] Write integration test for simulation flow (full sim playback + step-by-step advance + playback controls navigation) in tests/integration/simulation.test.tsx

**Checkpoint**: User Stories 1–4 functional. Player can run and watch full battle simulations.

---

## Phase 7: User Story 5 — Resultados e Histórico (Priority: P5)

**Goal**: After simulation finishes, player sees ranking with scores, survival indicators, round history breakdown, replay access, and new battle CTA

**Independent Test**: Access finished arena → ranking shows creatures by score → ❤️/💀 indicators → "Histórico de Rounds" shows event summaries → "Replay" re-plays simulation → "Nova Batalha" redirects to arena creation.

**Depends on**: US4 (simulation must produce finished arena with scores data)

### Tests for User Story 5

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation (Constitution IV)**

- [ ] T069 [P] [US5] Write unit tests for battle-service getScores and getRounds methods in tests/unit/services/battle-service-scores.test.ts
- [ ] T070 [P] [US5] Write unit tests for useScores hook (fetch scores, fetch rounds history) in tests/unit/hooks/useScores.test.ts

### Implementation for User Story 5

- [ ] T071 [US5] Extend battle-service with getScores(arenaId) and getRounds(arenaId) in src/services/battle-service.ts
- [ ] T072 [US5] Implement useScores hook with scores fetch, rounds history fetch, loading/error state in src/hooks/useScores.ts
- [ ] T073 [P] [US5] Implement score and date formatters in src/utils/format.ts
- [ ] T074 [P] [US5] Implement ResultsTable component with ranking position, creature icon, name, total score, alive ❤️ / eliminated 💀 indicator, and score breakdown per round in src/components/game/ResultsTable/ResultsTable.tsx and ResultsTable.module.css
- [ ] T075 [US5] Extend ArenaDetailPage with finished state: ResultsTable, final grid (last round positions), round history panel (GET /arenas/{id}/rounds), replay button (re-enters simulation view from round 1), "Nova Batalha" CTA linking to /arenas/new in src/pages/ArenaDetailPage/ArenaDetailPage.tsx
- [ ] T076 [US5] Write integration test for results display (ranking, scores, round history, replay navigation, new battle redirect) in tests/integration/results-replay.test.tsx

**Checkpoint**: All 5 user stories functional. Full gameplay loop complete.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, performance, error resilience, and final validation

- [ ] T077 [P] Audit all interactive components for keyboard navigation and add visible focus indicators (outline styles) across all components
- [ ] T078 [P] Verify and enforce prefers-reduced-motion media queries in src/styles/global.css and all component CSS modules (FR-027)
- [ ] T079 [P] Validate WCAG AA contrast ratios (≥ 4.5:1) for all text color / background combinations in design tokens (SC-010)
- [ ] T080 [P] Add connection-error fallback UI with retry button for fetch failures across all pages (Edge Case: API down)
- [ ] T081 Verify route-based code splitting: run vite-bundle-visualizer and confirm no chunk exceeds 250 kB uncompressed (SC-008)
- [ ] T082 Run full lint (npm run lint), format check (npm run format), and fix all warnings
- [ ] T083 Validate quickstart.md steps end-to-end: clone → install → env config → dev server → build → test → e2e

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — can start immediately after Foundational
- **US2 (Phase 4)**: Depends on Phase 2 — can run **in parallel** with US1
- **US3 (Phase 5)**: Depends on Phase 2 + US2 (creature-service needed for participant selection)
- **US4 (Phase 6)**: Depends on US3 (ArenaDetailPage + ArenaGrid pending state)
- **US5 (Phase 7)**: Depends on US4 (simulation must produce finished arena data)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependency Graph

```
Phase 1 (Setup)
    │
    ▼
Phase 2 (Foundational) ──── BLOCKS ALL ────
    │                                       │
    ▼                                       ▼
Phase 3 (US1: Auth) ◄──── parallel ────► Phase 4 (US2: Creatures)
                                            │
                                            ▼
                                     Phase 5 (US3: Arena Setup)
                                            │
                                            ▼
                                     Phase 6 (US4: Simulation)
                                            │
                                            ▼
                                     Phase 7 (US5: Results)
                                            │
                                            ▼
                                     Phase 8 (Polish)
```

### Within Each User Story

1. Tests MUST be written and FAIL before implementation (Constitution IV)
2. Service before hook
3. Hook before page
4. Components (marked [P]) can be built in parallel
5. Page integrates all components + hook
6. Integration test validates the full story

---

## Parallel Opportunities

### Phase 2 — Foundational

```
Parallel batch 1 (types — all [P]):
  T006: src/types/auth.ts
  T007: src/types/creature.ts
  T008: src/types/arena.ts
  T009: src/types/battle.ts

Parallel batch 2 (styles — all [P]):
  T010: src/styles/tokens.css
  T011: src/styles/global.css

Sequential (depends on types):
  T012: src/services/api-client.ts
  T013: src/contexts/AuthContext.tsx (depends on T012)

Parallel batch 3 (no dependencies on each other):
  T014: src/utils/validation.ts
  T015: src/components/ui/Button/
  T016: src/components/ui/Input/
  T017: src/components/ui/Modal/
  T018: src/components/ui/Toast/
  T019: src/components/layout/ProtectedRoute/
  T020: src/components/layout/Header/
  T021: src/components/layout/PageLayout/

Sequential:
  T022: src/main.tsx + src/App.tsx (depends on all layout + ProtectedRoute)
```

### Phase 3 — US1 (Auth)

```
Parallel batch (tests):
  T023: tests/unit/services/auth-service.test.ts
  T024: tests/unit/hooks/useAuth.test.ts

Sequential (service → hook):
  T025: src/services/auth-service.ts
  T026: src/hooks/useAuth.ts

Parallel batch (pages — different files):
  T027: src/pages/LoginPage/
  T028: src/pages/RegisterPage/

Sequential:
  T029: src/pages/DashboardPage/
  T030: tests/integration/auth-flow.test.tsx
```

### Phase 4 — US2 (Creatures)

```
Parallel batch (tests):
  T031: tests/unit/services/creature-service.test.ts
  T032: tests/unit/hooks/useCreatures.test.ts

Sequential (service → hook):
  T033: src/services/creature-service.ts
  T034: src/hooks/useCreatures.ts

Parallel batch (components — all different files):
  T035: src/components/ui/Pagination/
  T036: src/components/ui/EmojiPicker/
  T037: src/components/ui/Slider/
  T038: src/components/game/CreatureCard/

Sequential (depends on components):
  T039: src/components/game/CreatureForm/ (uses EmojiPicker, Slider, mini-grid)
  T040: src/pages/CreaturesPage/
  T041: src/pages/CreatureFormPage/
  T042: tests/integration/creature-crud.test.tsx
```

### Phase 5 — US3 (Arena Setup)

```
Parallel batch (tests):
  T043: tests/unit/services/arena-service.test.ts
  T044: tests/unit/hooks/useArena.test.ts

Sequential:
  T045: src/services/arena-service.ts

Parallel batch (hooks — different files):
  T046: src/hooks/useArena.ts
  T047: src/hooks/useParticipants.ts

Parallel batch (utils + components — all different files):
  T048: src/utils/grid.ts
  T049: src/components/ui/Badge/
  T050: src/components/ui/Select/
  T051: src/components/game/MoveSelector/
  T052: src/components/game/MoveSequence/
  T053: src/components/game/RoutePreview/

Sequential (depends on components + grid utils):
  T054: src/components/game/ArenaGrid/ (uses RoutePreview, grid.ts)
  T055: src/pages/ArenasPage/
  T056: src/pages/ArenaNewPage/
  T057: src/pages/ArenaDetailPage/ (pending state)
  T058: tests/integration/arena-setup.test.tsx
```

### Phase 6 — US4 (Simulation)

```
Parallel batch (tests):
  T059: tests/unit/services/battle-service.test.ts
  T060: tests/unit/hooks/useSimulation.test.ts

Sequential (service → hook):
  T061: src/services/battle-service.ts
  T062: src/hooks/useSimulation.ts

Parallel batch (components + CSS — all different files):
  T063: src/components/game/ArenaGrid/ArenaGrid.module.css (animation additions)
  T064: src/components/game/BattleLog/
  T065: src/components/game/Scoreboard/
  T066: src/components/game/PlaybackControls/

Sequential:
  T067: src/pages/ArenaDetailPage/ (running state extension)
  T068: tests/integration/simulation.test.tsx
```

### Phase 7 — US5 (Results)

```
Parallel batch (tests):
  T069: tests/unit/services/battle-service-scores.test.ts
  T070: tests/unit/hooks/useScores.test.ts

Sequential (service → hook):
  T071: src/services/battle-service.ts (extend with scores/rounds)
  T072: src/hooks/useScores.ts

Parallel batch (components):
  T073: src/utils/format.ts
  T074: src/components/game/ResultsTable/

Sequential:
  T075: src/pages/ArenaDetailPage/ (finished state extension)
  T076: tests/integration/results-replay.test.tsx
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Auth)
4. **STOP and VALIDATE**: Player can register, login, see dashboard, logout
5. Deploy/demo if ready — **this is the MVP**

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 (Auth) → Test independently → **Deploy MVP** 🎯
3. US2 (Creatures) → Test independently → Deploy (player can build army)
4. US3 (Arena Setup) → Test independently → Deploy (player can prepare battles)
5. US4 (Simulation) → Test independently → Deploy (player can fight!)
6. US5 (Results) → Test independently → Deploy (full gameplay loop!)
7. Polish → Final release

### Parallel Team Strategy

With 2 developers after Foundational:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - **Developer A**: US1 (Auth) → US3 (Arena Setup) → US4 (Simulation)
   - **Developer B**: US2 (Creatures) → US5 (Results, after US4 merges)
3. Both: Polish phase

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps task to specific user story for traceability
- Constitution IV: Write tests first, confirm RED, then implement GREEN
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- The API already exists — no backend tasks in this plan
- All TypeScript types are derived from Pydantic schemas in data-model.md
- All API calls reference contracts/api-routes.md as the single source of truth
