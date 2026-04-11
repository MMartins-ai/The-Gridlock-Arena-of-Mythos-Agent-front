const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

let token: string | null = null
let onUnauthorized: (() => void) | null = null

export function setToken(newToken: string): void {
  token = newToken
}

export function clearToken(): void {
  token = null
}

export function getToken(): string | null {
  return token
}

export function setOnUnauthorized(callback: () => void): void {
  onUnauthorized = callback
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail)
    this.name = 'ApiError'
  }
}

interface FetchOptions {
  method?: string
  body?: unknown
  headers?: Record<string, string>
}

export async function apiFetch<T>(path: string, options: FetchOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (response.status === 401) {
    clearToken()
    onUnauthorized?.()
    throw new ApiError(401, 'Não autorizado')
  }

  if (response.status === 204) {
    return undefined as T
  }

  const data = await response.json()

  if (!response.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : JSON.stringify(data?.detail) || `Erro ${response.status}`
    throw new ApiError(response.status, detail)
  }

  return data as T
}
