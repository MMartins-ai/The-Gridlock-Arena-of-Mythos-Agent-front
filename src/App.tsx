import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { ToastProvider } from '@/components/ui/Toast/Toast'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute/ProtectedRoute'
import { PageLayout } from '@/components/layout/PageLayout/PageLayout'

const LoginPage = lazy(() => import('@/pages/LoginPage/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage/RegisterPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage/DashboardPage'))
const CreaturesPage = lazy(() => import('@/pages/CreaturesPage/CreaturesPage'))
const CreatureFormPage = lazy(() => import('@/pages/CreatureFormPage/CreatureFormPage'))
const ArenasPage = lazy(() => import('@/pages/ArenasPage/ArenasPage'))
const ArenaNewPage = lazy(() => import('@/pages/ArenaNewPage/ArenaNewPage'))
const ArenaDetailPage = lazy(() => import('@/pages/ArenaDetailPage/ArenaDetailPage'))

function Loading() {
  return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>Carregando...</div>
}

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<Loading />}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: '/registro',
    element: (
      <Suspense fallback={<Loading />}>
        <RegisterPage />
      </Suspense>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <PageLayout />,
        children: [
          {
            path: '/dashboard',
            element: (
              <Suspense fallback={<Loading />}>
                <DashboardPage />
              </Suspense>
            ),
          },
          {
            path: '/criaturas',
            element: (
              <Suspense fallback={<Loading />}>
                <CreaturesPage />
              </Suspense>
            ),
          },
          {
            path: '/criaturas/nova',
            element: (
              <Suspense fallback={<Loading />}>
                <CreatureFormPage />
              </Suspense>
            ),
          },
          {
            path: '/criaturas/:id/editar',
            element: (
              <Suspense fallback={<Loading />}>
                <CreatureFormPage />
              </Suspense>
            ),
          },
          {
            path: '/arenas',
            element: (
              <Suspense fallback={<Loading />}>
                <ArenasPage />
              </Suspense>
            ),
          },
          {
            path: '/arenas/nova',
            element: (
              <Suspense fallback={<Loading />}>
                <ArenaNewPage />
              </Suspense>
            ),
          },
          {
            path: '/arenas/:id',
            element: (
              <Suspense fallback={<Loading />}>
                <ArenaDetailPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
])

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </AuthProvider>
  )
}
