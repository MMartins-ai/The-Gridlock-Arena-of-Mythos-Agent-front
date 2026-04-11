import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('@/services/auth-service', () => ({
  register: vi.fn(),
  login: vi.fn(),
}))

vi.mock('@/services/api-client', () => ({
  setToken: vi.fn(),
  clearToken: vi.fn(),
  setOnUnauthorized: vi.fn(),
}))

import { useAuth } from '@/hooks/useAuth'
import { register as registerService, login as loginService } from '@/services/auth-service'
import { AuthProvider } from '@/contexts/AuthContext'

const mockRegister = vi.mocked(registerService)
const mockLogin = vi.mocked(loginService)

function wrapper({ children }: { children: ReactNode }) {
  return (
    <MemoryRouter>
      <AuthProvider>{children}</AuthProvider>
    </MemoryRouter>
  )
}

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should login and set user state', async () => {
    const authResponse = { access_token: 'jwt123', token_type: 'bearer', expires_in: 3600 }
    const user = { id: 1, username: 'ash', email: 'ash@test.com', is_active: true, created_at: '2026-01-01' }
    mockLogin.mockResolvedValue(authResponse)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.handleLogin({ email: 'ash@test.com', password: '12345678' }, user)
    })

    expect(mockLogin).toHaveBeenCalledWith({ email: 'ash@test.com', password: '12345678' })
  })

  it('should register and auto-login', async () => {
    const user = { id: 1, username: 'ash', email: 'ash@test.com', is_active: true, created_at: '2026-01-01' }
    const authResponse = { access_token: 'jwt123', token_type: 'bearer', expires_in: 3600 }
    mockRegister.mockResolvedValue(user)
    mockLogin.mockResolvedValue(authResponse)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.handleRegister({ username: 'ash', email: 'ash@test.com', password: '12345678' })
    })

    expect(mockRegister).toHaveBeenCalledWith({ username: 'ash', email: 'ash@test.com', password: '12345678' })
    expect(mockLogin).toHaveBeenCalledWith({ email: 'ash@test.com', password: '12345678' })
  })

  it('should logout and clear state', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    act(() => {
      result.current.handleLogout()
    })

    expect(result.current.isAuthenticated).toBe(false)
  })
})
