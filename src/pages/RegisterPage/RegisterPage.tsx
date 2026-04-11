import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/Input/Input'
import { Button } from '@/components/ui/Button/Button'
import { useAuth } from '@/hooks/useAuth'
import { validateEmail, validatePassword, validateUsername } from '@/utils/validation'
import { ApiError } from '@/services/api-client'
import styles from './RegisterPage.module.css'

export default function RegisterPage() {
  const { handleRegister } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    const userErr = validateUsername(username)
    const emailErr = validateEmail(email)
    const passErr = validatePassword(password)
    if (userErr) next.username = userErr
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
      await handleRegister({ username, email, password })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setApiError(err.detail)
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
        <h1 className={styles.title}>⚔️ Criar Conta</h1>
        <p className={styles.subtitle}>Registre-se para entrar na arena</p>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <Input
            label="Nome de usuário"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={errors.username}
            autoComplete="username"
          />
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
            autoComplete="new-password"
          />

          {apiError && <p className={styles.error} role="alert">{apiError}</p>}

          <Button type="submit" loading={loading}>
            Criar conta
          </Button>
        </form>

        <p className={styles.footer}>
          Já tem conta? <Link to="/">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
