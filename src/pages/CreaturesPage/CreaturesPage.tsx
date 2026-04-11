import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCreatures } from '@/hooks/useCreatures'
import { CreatureCard } from '@/components/game/CreatureCard/CreatureCard'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { Modal } from '@/components/ui/Modal/Modal'
import { Button } from '@/components/ui/Button/Button'
import { useToast } from '@/components/ui/Toast/Toast'
import styles from './CreaturesPage.module.css'

export default function CreaturesPage() {
  const { creatures, page, pages, loading, error, setPage, remove } = useCreatures()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (deleteId === null) return
    setDeleting(true)
    try {
      await remove(deleteId)
      showToast('Criatura excluída com sucesso')
    } catch {
      showToast('Erro ao excluir criatura', 'error')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  if (error) return <div className={styles.error}>{error}</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Criaturas</h1>
        <Link to="/criaturas/nova">
          <Button>+ Nova Criatura</Button>
        </Link>
      </div>

      {loading && <p>Carregando...</p>}

      {!loading && creatures.length === 0 && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🐉</div>
          <p>Crie sua primeira criatura!</p>
          <Link to="/criaturas/nova">
            <Button>Criar Criatura</Button>
          </Link>
        </div>
      )}

      {!loading && creatures.length > 0 && (
        <>
          <div className={styles.list}>
            {creatures.map((c) => (
              <CreatureCard
                key={c.id}
                creature={c}
                onEdit={() => navigate(`/criaturas/${c.id}/editar`)}
                onDelete={() => setDeleteId(c.id)}
              />
            ))}
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={deleteId !== null}
        title="Excluir criatura"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        confirmLabel={deleting ? 'Excluindo...' : 'Excluir'}
      >
        <p>Tem certeza que deseja excluir esta criatura? Esta ação não pode ser desfeita.</p>
      </Modal>
    </div>
  )
}
