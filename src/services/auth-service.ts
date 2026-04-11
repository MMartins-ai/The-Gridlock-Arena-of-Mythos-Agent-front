import type { User, RegisterRequest, LoginRequest, AuthResponse } from '@/types/auth'
import { apiFetch, setToken } from './api-client'

export async function register(data: RegisterRequest): Promise<User> {
  return apiFetch<User>('/auth/register', { method: 'POST', body: data })
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: data })
  setToken(response.access_token)
  return response
}
