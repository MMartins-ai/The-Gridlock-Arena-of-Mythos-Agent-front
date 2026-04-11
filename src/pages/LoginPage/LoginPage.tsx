import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/Input/Input'
import { Button } from '@/components/ui/Button/Button'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail, validatePassword } from '@/utils/validation'
import { ApiError } from '@/services/api-client'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const { handleLogin } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    const emailErr = validateEmail(email)
    const passErr = validatePassword(password)
    if (emailErr) next.email = emailErr
    if (passErr) next.password = passErr
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setApiError('')
    if (!validate()) return

    setLoading(true)
    try {
      await handleLogin({ email, password })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setApiError('Email ou senha incorretos')
      } else if (err instanceof ApiError) {
        setApiError(err.detail)
      } else {
        setApiError('Erro de conexão. Tente novamente.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>⚔️ Gridlock Arena</h1>
        <p className={styles.subtitle}>Entre na arena e comande suas criaturas</p>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Senha"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            autoComplete="current-password"
          />

          {apiError && <p className={styles.error} role="alert">{apiError}</p>}

          <Button type="submit" loading={loading}>
            Entrar
          </Button>
        </form>

        <p className={styles.footer}>
          Não tem conta? <Link to="/registro">Criar conta</Link>
        </p>
      </div>
    </div>
  )
}
