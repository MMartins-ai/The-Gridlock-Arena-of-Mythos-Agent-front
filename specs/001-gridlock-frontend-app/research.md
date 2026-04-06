# Research — 001-gridlock-frontend-app

**Feature**: The Gridlock Arena of Mythos — Frontend  
**Date**: 2026-04-06  
**Status**: Complete

---

## R-001: React Router Strategy

**Question**: Which routing library and pattern for the SPA?

**Decision**: React Router v6 (latest stable) with `createBrowserRouter` and route-based lazy loading.

**Rationale**:
- React Router v6 is the de facto standard for React SPAs; no additional justification needed per Constitution V (framework built-in preference).
- `createBrowserRouter` supports data loaders but we won't use them — data fetching stays in hooks (Constitution III compliance).
- Route-based code splitting via `React.lazy` + `Suspense` keeps each page chunk under 250 kB (Constitution V).

**Alternatives Considered**:
- TanStack Router — more powerful typing, but introduces an unnecessary dependency for a 9-route SPA. Rejected per Constitution V (YAGNI).
- Manual hash routing — poor UX, no browser history support. Rejected.

---

## R-002: JWT Token Storage & Auth State

**Question**: How to store JWT in memory while making it accessible across components?

**Decision**: Module-level variable in `services/api-client.ts` + React Context (`AuthContext`) for UI state.

**Rationale**:
- Constitution II mandates: NO localStorage, NO sessionStorage, memory only.
- The actual token string lives in a closure within `api-client.ts` — never exposed to components.
- `AuthContext` holds `{ isAuthenticated: boolean, user: User | null, login, register, logout }` — components never see the raw token.
- `api-client.ts` exports `setToken(token)` and `clearToken()` called by `useAuth` hook; every `fetch` call injects `Authorization: Bearer` from the closure automatically.
- On 401 response, `api-client.ts` calls `clearToken()` and dispatches a custom event or callback to trigger redirect.

**Alternatives Considered**:
- httpOnly cookies — the backend uses Bearer token scheme (not cookie-based auth), so this isn't applicable without backend changes. Rejected.
- Zustand/Redux for auth state — adds a dependency for state that only needs provider-level scope. Rejected per Constitution V.
- sessionStorage with XSS mitigation — violates Constitution II explicitly. Rejected.

---

## R-003: Grid Animation for Battle Simulation

**Question**: How to animate creature movement and battles on the 5×5 grid without animation libraries?

**Decision**: CSS transitions on grid cell contents with `transition` property + CSS keyframe `@keyframes` for battle highlight. Controlled by React state updates with `setTimeout` intervals.

**Rationale**:
- Constitution V: no animation libraries (no Framer Motion, no GSAP, no React Spring).
- The grid is a CSS Grid of 25 cells. Each cell renders its content (creature emoji or empty).
- Between rounds: React state updates the cell contents. CSS `transition: opacity 0.3s, transform 0.3s` handles fade/slide.
- Battle cells: `@keyframes pulse` on the cell border (glow effect) triggered by a `.battle` CSS class.
- `prefers-reduced-motion`: all transitions set to `duration: 0s` via media query (FR-027).
- Auto-play mode: `useSimulation` hook uses `setInterval` with configurable speed (500ms–2000ms per round).

**Alternatives Considered**:
- Canvas/WebGL rendering — massive overkill for a 5×5 emoji grid. Rejected per Constitution V.
- Framer Motion — popular but adds ~30 kB to bundle for something CSS can do natively. Rejected per Constitution V.
- No animation at all — loses the "money moment" of the simulation. Spec requires visual transitions (FR-018). Rejected.

---

## R-004: API Client Pattern

**Question**: How to build the thin typed fetch wrapper mandated by the constitution?

**Decision**: Single `api-client.ts` module exporting a generic typed `apiFetch<T>` function.

**Rationale**:
- Constitution mandates native `fetch` with thin typed wrapper — no axios, no ky, no ofetch.
- Pattern:
  ```
  apiFetch<T>(path, options?) → Promise<T>
  ```
  - Prepends `VITE_API_BASE_URL` to path
  - Injects `Authorization: Bearer` if token exists
  - Parses JSON response
  - On 401: clears token, triggers auth redirect
  - On 4xx/5xx: throws typed `ApiError` with status and detail
- Service modules (`auth-service.ts`, `creature-service.ts`, etc.) call `apiFetch` with specific return types.
- Return types are the TypeScript interfaces from `src/types/`.

**Alternatives Considered**:
- axios — adds dependency, Constitution V says prefer native fetch. Rejected.
- RTK Query / TanStack Query — powerful but adds state management dependency for a simple polling-free app. Rejected per Constitution V (YAGNI for v1).
- Raw fetch calls in each service — duplicates header injection and error handling. Rejected (DRY).

---

## R-005: Route-Based Code Splitting

**Question**: How to ensure bundle chunks stay under 250 kB?

**Decision**: Each page wrapped in `React.lazy(() => import('./pages/XPage'))` + `<Suspense>` at the router level.

**Rationale**:
- Vite automatically splits lazy-loaded routes into separate chunks.
- With only React + CSS Modules, each page chunk will be well under 250 kB.
- Shared code (api-client, types, UI components) goes into a shared vendor chunk.
- Constitution V requires monitoring — `vite-plugin-bundle-analyzer` or `npx vite-bundle-visualizer` for CI checks.

**Alternatives Considered**:
- No code splitting — with ~9 routes and minimal dependencies, the total bundle would likely stay under 250 kB anyway. However, as the app grows, this would become a problem. Lazy loading is a cheap insurance.
- Module federation / microfrontends — massive overkill. Rejected.

---

## R-006: Form Validation Strategy

**Question**: How to handle client-side validation + API error display?

**Decision**: Custom validation in `utils/validation.ts` + inline error states in forms. No form library.

**Rationale**:
- Constitution V: prefer native APIs, no unjustified deps.
- Forms in this app are simple (3–5 fields max): login, register, creature, arena name, participant moves.
- Validation rules are derived from API contracts:
  - Power: 1–10 (integer)
  - Position: row 0–4, col 0–4
  - Moves: array of 1–3 items, each UP/DOWN/LEFT/RIGHT
  - Username: non-empty string
  - Email: valid format
  - Password: min 8 characters
- API errors (409, 422, 401) are caught by `apiFetch` and surfaced as typed errors to components.

**Alternatives Considered**:
- React Hook Form + Zod — powerful but overkill for 5 simple forms. Adds two dependencies. Rejected per Constitution V.
- Formik + Yup — legacy approach, heavy. Rejected.

---

## R-007: Routing Guard for Protected Routes

**Question**: How to protect routes that require authentication?

**Decision**: `ProtectedRoute` wrapper component that checks `AuthContext.isAuthenticated` and redirects to `/` if false.

**Rationale**:
- Constitution II: every protected route MUST verify token validity before rendering.
- Pattern: `<ProtectedRoute>` wraps page-level components in the router config.
- If `isAuthenticated === false`, redirects via `<Navigate to="/" replace />`.
- Token validation is implicit: if the token exists in memory, the user is considered authenticated. On first API call failure (401), the global handler clears and redirects.
- No preemptive token expiry check on the frontend (JWT decode for `exp`) — keep it simple, let the backend validate.

**Alternatives Considered**:
- Decode JWT on client to check `exp` before each navigation — adds complexity, the backend is the authority for token validity. Rejected per Constitution V (YAGNI).
- Server-side rendering with auth middleware — not applicable for SPA with Vite. Rejected.
