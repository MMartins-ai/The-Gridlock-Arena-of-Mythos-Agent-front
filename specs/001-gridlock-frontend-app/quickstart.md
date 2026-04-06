# Quickstart — Gridlock Arena Frontend

**Feature**: 001-gridlock-frontend-app  
**Stack**: TypeScript 5.x · React 18+ · Vite · CSS Modules

---

## Prerequisites

| Requirement | Minimum Version |
|-------------|----------------|
| Node.js     | 18 LTS         |
| npm          | 9+             |
| Backend API  | Running on `http://localhost:8000` (or configured URL) |

---

## 1. Clone & Install

```bash
git clone <repo-url> The-Gridlock-Arena-of-Mythos-Agent-front
cd The-Gridlock-Arena-of-Mythos-Agent-front
git checkout 001-gridlock-frontend-app
npm install
```

---

## 2. Environment

Create `.env.local` at project root:

```env
VITE_API_BASE_URL=http://localhost:8000
```

> Only `VITE_`-prefixed variables are exposed to the client.  
> Never store secrets in env — JWT token is managed at runtime in memory.

---

## 3. Development Server

```bash
npm run dev
```

Opens at `http://localhost:5173` by default (Vite).

---

## 4. Build

```bash
npm run build
```

Outputs to `dist/`. Serve with any static file server.

```bash
npm run preview   # local preview of prod build
```

---

## 5. Testing

### Unit & Integration (Vitest + React Testing Library)

```bash
npm run test          # watch mode
npm run test:ci       # single run + coverage
```

### End-to-End (Playwright)

```bash
npx playwright install --with-deps   # one-time browser install
npm run test:e2e
```

---

## 6. Lint & Format

```bash
npm run lint          # ESLint
npm run format        # Prettier
```

---

## 7. Project Structure (key paths)

```
src/
├── main.tsx            # Entry point, router setup
├── App.tsx             # Root layout, Suspense boundary
├── services/
│   └── api-client.ts   # Generic apiFetch<T>, JWT storage
├── contexts/
│   └── AuthContext.tsx  # Auth state provider
├── components/
│   ├── ui/             # Reusable primitives (Button, Input, Modal…)
│   └── game/           # Domain components (Grid, CreatureCard…)
├── pages/              # Route-level components (React.lazy)
├── hooks/              # Custom hooks (useCreatures, useArena…)
├── types/              # TypeScript interfaces (mirrors API schemas)
└── utils/              # Validation, formatters, constants
tests/
├── unit/               # Vitest tests
├── integration/        # RTL render tests
└── e2e/                # Playwright specs
```

---

## 8. Key Scripts (package.json)

| Script       | Description                    |
|-------------|--------------------------------|
| `dev`        | Start Vite dev server          |
| `build`      | Production build               |
| `preview`    | Preview production build       |
| `test`       | Vitest watch mode              |
| `test:ci`    | Vitest single run + coverage   |
| `test:e2e`   | Playwright E2E tests           |
| `lint`       | ESLint check                   |
| `format`     | Prettier format                |

---

## 9. Common Tasks

### Add a new page

1. Create `src/pages/NewPage.tsx`
2. Add lazy import in `src/main.tsx`:
   ```ts
   const NewPage = React.lazy(() => import('./pages/NewPage'));
   ```
3. Add route in `createBrowserRouter` config
4. If protected, wrap with `<ProtectedRoute>`

### Add a new API call

1. Define request/response types in `src/types/`
2. Create hook in `src/hooks/` using `apiFetch<T>` from `services/api-client.ts`
3. Consume hook in the appropriate page component

### Debug API issues

- Check `VITE_API_BASE_URL` in `.env.local`
- Verify backend is running and accessible
- Check browser DevTools Network tab for request/response details
- 401 responses auto-clear token and redirect to login
