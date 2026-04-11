import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { User } from '../types/auth'
import { clearToken, setOnUnauthorized } from '../services/api-client'

interface AuthContextType {
  isAuthenticated: boolean
  user: User | null
  setAuth: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  const setAuth = useCallback((newUser: User) => {
    setUser(newUser)
  }, [])

  useEffect(() => {
    setOnUnauthorized(logout)
  }, [logout])

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider')
  }
  return context
}
