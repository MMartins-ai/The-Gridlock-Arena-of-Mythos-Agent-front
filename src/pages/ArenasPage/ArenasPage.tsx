import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { listArenas, deleteArena } from '@/services/arena-service'
import type { Arena } from '@/types/arena'
import type { Paginated } from '@/types/creature'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { Pagination } from '@/components/ui/Pagination/Pagination'
import { Modal } from '@/components/ui/Modal/Modal'
import { useToast } from '@/components/ui/Toast/Toast'
import styles from './ArenasPage.module.css'

export default function ArenasPage() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Arena> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const fetchList = useCallback(async (p: number) => {
    setLoading(true)
    setError(null)
    try {
      const result = await listArenas(p, 10)
      setData(result)
    } catch {
      setError('Erro ao carregar arenas')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchList(page) }, [page, fetchList])

  const handleDelete = async () => {
    if (deleteId === null) return
    try {
      await deleteArena(deleteId)
      showToast('Arena excluída com sucesso')
      await fetchList(page)
    } catch {
      showToast('Erro ao excluir arena', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  if (error) return <div className={styles.error}>{error}</div>

  const arenas = data?.items ?? []

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Arenas</h1>
        <Link to="/arenas/nova"><Button>+ Nova Arena</Button></Link>
      </div>

      {loading && <p>Carregando...</p>}

      {!loading && arenas.length === 0 && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🏟️</div>
          <p>Crie sua primeira arena!</p>
          <Link to="/arenas/nova"><Button>Criar Arena</Button></Link>
        </div>
      )}

      {!loading && arenas.length > 0 && (
        <>
          <div className={styles.list}>
            {arenas.map((a) => (
              <div key={a.id} className={styles.card} onClick={() => navigate(`/arenas/${a.id}`)} role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate(`/arenas/${a.id}`)}>
                <div className={styles.cardInfo}>
                  <span className={styles.cardName}>{a.name}</span>
                  <Badge status={a.status} />
                </div>
                <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
                  <Button variant="danger" onClick={() => setDeleteId(a.id)}>Excluir</Button>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} pages={data ? Math.ceil(data.total / (data.size || 10)) : 0} onPageChange={setPage} />
        </>
      )}

      <Modal open={deleteId !== null} title="Excluir arena" onConfirm={handleDelete} onCancel={() => setDeleteId(null)}>
        <p>Tem certeza que deseja excluir esta arena?</p>
      </Modal>
    </div>
  )
}
