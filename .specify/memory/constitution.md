<!--
SYNC IMPACT REPORT
==================
Version change: (none) → 1.0.0  (initial ratification)
Modified principles: N/A — initial creation from template
Added sections: Core Principles (I–V), Technology Stack, Development Workflow, Governance
Removed sections: N/A
Templates requiring updates:
  ✅ .specify/templates/plan-template.md — Constitution Check gates align with Principles I–V
  ✅ .specify/templates/spec-template.md — No structural changes required; API-Contract-First principle
                                           mandates that acceptance scenarios reference API endpoints
  ✅ .specify/templates/tasks-template.md — No structural changes required; Test-First principle
                                            requires T00x test tasks before implementation tasks
Follow-up TODOs: none
-->

# The Gridlock Arena of Mythos — Frontend Constitution

## Core Principles

### I. API Contract First

The frontend MUST treat `docs/arquitetura-api.md` as the single source of truth for all
backend interactions.

- TypeScript interfaces/types MUST be derived from the Pydantic schemas defined in the API
  architecture document before any component, hook, or service is implemented.
- API calls MUST target only the endpoints listed in the contract table (Section 9 of the
  architecture document); any deviation requires an explicit amendment to this constitution.
- Request/response shapes that diverge from the documented contracts MUST be treated as bugs
  and fixed immediately — never worked around in the UI layer.
- The OpenAPI docs served by the backend (`/docs`) MUST be used to validate contract
  compliance during development.

### II. Secure Token Handling

JWT tokens MUST be handled in a manner that does not expose them to XSS attacks or
unintended persistence.

- Tokens MUST NOT be stored in `localStorage` or `sessionStorage`.
- Tokens MUST be stored in memory (JavaScript module-level variable) or via `httpOnly`
  cookies when the backend provides a cookie-based auth flow.
- Every protected route/view MUST verify token validity before rendering any content.
- On receiving HTTP `401 Unauthorized`, the application MUST clear the stored token and
  redirect the user to the login page immediately — no silent retries with invalid tokens.
- No secret values (API keys, JWT secrets) MUST appear anywhere in the client codebase
  or build artifacts.

### III. Component-Driven Development

The UI MUST be built as a hierarchy of isolated, single-responsibility components.

- Each component MUST encapsulate exactly one UI concern; no monolithic page-level
  components that mix data fetching, business logic, and presentation.
- Components MUST be independently renderable and testable in isolation (using a component
  testing strategy such as React Testing Library or equivalent).
- Shared UI primitives (buttons, inputs, grid cells) MUST live in a dedicated
  `components/ui/` directory and MUST NOT contain business logic.
- Game-specific components (arena grid, creature card, scoreboard) MUST live in
  `components/game/` and depend only on typed props — no direct API calls inside them.
- Data fetching MUST be colocated in dedicated hooks or service modules, never inline
  inside presentational components.

### IV. Test-First (NON-NEGOTIABLE)

TDD is mandatory for all non-trivial logic in this project.

- Tests MUST be written and confirmed to fail (RED phase) before any implementation code
  is written.
- The Red → Green → Refactor cycle MUST be followed strictly; refactoring MUST only occur
  when all tests are green.
- Unit tests MUST cover: all service/hook logic, battle-simulation utilities, token
  management functions, and form validation.
- Integration/E2E tests MUST cover the critical user journeys: register, login, create
  creature, create arena, add participants, run simulation, and view results.
- Test coverage for files under `src/services/` and `src/utils/` MUST remain above 80%.
- No feature branch MUST be merged if any existing test is red.

### V. Simplicity & Performance

The application MUST remain lean, fast, and maintainable.

- YAGNI: features MUST NOT be added unless explicitly required by documented user stories.
- No third-party dependencies MUST be introduced without justification in the relevant
  pull request; prefer native browser APIs and framework built-ins.
- Pages MUST achieve a Lighthouse Performance score ≥ 90 on desktop.
- Time to Interactive for the arena simulation view MUST remain under 3 seconds on a
  standard broadband connection (≥ 10 Mbps).
- Bundle size MUST be monitored; any single route chunk exceeding 250 kB (uncompressed)
  requires explicit approval and optimization justification.

## Technology Stack

The following technology choices are established for v1.0.0 and MUST NOT be changed
without a MAJOR constitution amendment:

| Layer | Technology |
|---|---|
| Language | TypeScript 5.x (strict mode enabled) |
| UI Framework | React 18+ |
| Build Tool | Vite |
| Styling | CSS Modules (scoped per component) |
| HTTP Client | Native `fetch` with a thin typed wrapper |
| Unit Testing | Vitest + React Testing Library |
| E2E Testing | Playwright |
| Linting | ESLint (typescript-eslint recommended ruleset) |
| Formatting | Prettier |

Backend API base URL MUST be read exclusively from the environment variable
`VITE_API_BASE_URL`; it MUST NOT be hard-coded anywhere in source files.

## Development Workflow

- All work MUST begin from a specification (`spec.md`) that references at least one API
  endpoint from `docs/arquitetura-api.md`.
- Constitution Check (see gates below) MUST pass before implementation begins and MUST
  be re-verified before a pull request is opened.
- Pull requests MUST include: passing test suite, Lighthouse score evidence for any new
  page/route, and a Constitution Check table confirming compliance.

### Constitution Check Gates

| Principle | Gate |
|---|---|
| I — API Contract First | TypeScript types derived from API schema; no undocumented endpoint calls |
| II — Secure Token Handling | Token stored in memory only; `401` triggers logout + redirect |
| III — Component-Driven | No business logic inside presentational components; hooks/services isolated |
| IV — Test-First | RED phase confirmed before implementation; coverage ≥ 80% on services/utils |
| V — Simplicity & Performance | Lighthouse ≥ 90; no unjustified dependencies; bundle chunks ≤ 250 kB |

## Governance

- This constitution supersedes all other development guidelines for this repository.
- All pull requests and code reviews MUST verify compliance with the five Core Principles
  using the Constitution Check Gates table above.
- Amendments MUST follow semantic versioning:
  - **MAJOR**: removal or redefinition of a Core Principle, or a breaking change to the
    technology stack.
  - **MINOR**: addition of a new principle, section, or materially expanded guidance.
  - **PATCH**: clarifications, wording fixes, or minor non-semantic refinements.
- Any amendment MUST be proposed as a dedicated pull request, reviewed by at least one
  other contributor, and merged only after tests confirm the change does not break existing
  compliance checks.
- Complexity MUST always be justified; when in doubt, apply Principle V (Simplicity).
- Runtime development guidance is maintained in `docs/` alongside this constitution.

**Version**: 1.0.0 | **Ratified**: 2026-04-06 | **Last Amended**: 2026-04-06
