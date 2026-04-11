import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createArena } from '@/services/arena-service'
import { validateArenaName } from '@/utils/validation'
import { Input } from '@/components/ui/Input/Input'
import { Button } from '@/components/ui/Button/Button'
import { useToast } from '@/components/ui/Toast/Toast'
import styles from './ArenaNewPage.module.css'

export default function ArenaNewPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nameErr = validateArenaName(name)
    if (nameErr) {
      setError(nameErr)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const arena = await createArena({ name })
      showToast('Arena criada com sucesso')
      navigate(`/arenas/${arena.id}`)
    } catch {
      setError('Erro ao criar arena')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Nova Arena</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <Input
          label="Nome da Arena"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error ?? undefined}
          required
        />
        <Button type="submit" loading={loading}>Criar Arena</Button>
      </form>
    </div>
  )
}
