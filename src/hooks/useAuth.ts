import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { login, register } from '@/services/auth-service'
import type { LoginRequest, RegisterRequest, User } from '@/types/auth'

export function useAuth() {
  const { isAuthenticated, user, setAuth, logout } = useAuthContext()
  const navigate = useNavigate()

  const handleLogin = useCallback(
    async (data: LoginRequest, userFromRegister?: User) => {
      await login(data)
      if (userFromRegister) {
        setAuth(userFromRegister)
      }
      navigate('/dashboard', { replace: true })
    },
    [setAuth, navigate],
  )

  const handleRegister = useCallback(
    async (data: RegisterRequest) => {
      const newUser = await register(data)
      await login({ email: data.email, password: data.password })
      setAuth(newUser)
      navigate('/dashboard', { replace: true })
    },
    [setAuth, navigate],
  )

  const handleLogout = useCallback(() => {
    logout()
    navigate('/', { replace: true })
  }, [logout, navigate])

  return { isAuthenticated, user, handleLogin, handleRegister, handleLogout }
}
