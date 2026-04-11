import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/services/api-client', () => ({
  apiFetch: vi.fn(),
  setToken: vi.fn(),
}))

import { register, login } from '@/services/auth-service'
import { apiFetch, setToken } from '@/services/api-client'

const mockApiFetch = vi.mocked(apiFetch)
const mockSetToken = vi.mocked(setToken)

describe('auth-service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('register', () => {
    it('should POST /auth/register and return User', async () => {
      const user = { id: 1, username: 'ash', email: 'ash@test.com', is_active: true, created_at: '2026-01-01' }
      mockApiFetch.mockResolvedValue(user)

      const result = await register({ username: 'ash', email: 'ash@test.com', password: '12345678' })

      expect(mockApiFetch).toHaveBeenCalledWith('/auth/register', {
        method: 'POST',
        body: { username: 'ash', email: 'ash@test.com', password: '12345678' },
      })
      expect(result).toEqual(user)
    })

    it('should propagate ApiError on 409', async () => {
      mockApiFetch.mockRejectedValue({ status: 409, detail: 'Email already exists' })

      await expect(register({ username: 'ash', email: 'dup@test.com', password: '12345678' })).rejects.toEqual({
        status: 409,
        detail: 'Email already exists',
      })
    })
  })

  describe('login', () => {
    it('should POST /auth/login, set token, and return AuthResponse', async () => {
      const authResponse = { access_token: 'jwt123', token_type: 'bearer', expires_in: 3600 }
      mockApiFetch.mockResolvedValue(authResponse)

      const result = await login({ email: 'ash@test.com', password: '12345678' })

      expect(mockApiFetch).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: { email: 'ash@test.com', password: '12345678' },
      })
      expect(mockSetToken).toHaveBeenCalledWith('jwt123')
      expect(result).toEqual(authResponse)
    })

    it('should propagate ApiError on 401', async () => {
      mockApiFetch.mockRejectedValue({ status: 401, detail: 'Invalid credentials' })

      await expect(login({ email: 'ash@test.com', password: 'wrong' })).rejects.toEqual({
        status: 401,
        detail: 'Invalid credentials',
      })
    })
  })
})
