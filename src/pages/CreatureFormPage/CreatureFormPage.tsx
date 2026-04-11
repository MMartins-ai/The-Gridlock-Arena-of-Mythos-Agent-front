import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CreatureForm } from '@/components/game/CreatureForm/CreatureForm'
import { getCreature, createCreature, updateCreature } from '@/services/creature-service'
import { useToast } from '@/components/ui/Toast/Toast'
import { ApiError } from '@/services/api-client'
import type { Creature, CreatureCreate } from '@/types/creature'
import styles from './CreatureFormPage.module.css'

export default function CreatureFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const isEdit = !!id

  const [creature, setCreature] = useState<Creature | null>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getCreature(Number(id))
      .then(setCreature)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          showToast('Criatura não encontrada', 'error')
          navigate('/criaturas', { replace: true })
        }
      })
      .finally(() => setLoading(false))
  }, [id, navigate, showToast])

  const handleSubmit = async (data: CreatureCreate) => {
    setSubmitting(true)
    setApiError('')
    try {
      if (isEdit) {
        await updateCreature(Number(id), data)
        showToast('Criatura atualizada com sucesso')
      } else {
        await createCreature(data)
        showToast('Criatura criada com sucesso')
      }
      navigate('/criaturas')
    } catch (err) {
      if (err instanceof ApiError) setApiError(err.detail)
      else setApiError('Erro de conexão')
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <p>Carregando...</p>

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{isEdit ? 'Editar Criatura' : 'Nova Criatura'}</h1>
      {apiError && <p className={styles.error} role="alert">{apiError}</p>}
      <CreatureForm
        initial={creature ?? undefined}
        onSubmit={handleSubmit}
        loading={submitting}
        submitLabel={isEdit ? 'Salvar alterações' : 'Criar criatura'}
      />
    </div>
  )
}
