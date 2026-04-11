import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '@/contexts/AuthContext'
import { apiFetch } from '@/services/api-client'
import type { Paginated } from '@/types/creature'
import type { Creature } from '@/types/creature'
import type { Arena } from '@/types/arena'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { user } = useAuthContext()
  const [creatureCount, setCreatureCount] = useState<number | null>(null)
  const [arenaCount, setArenaCount] = useState<number | null>(null)

  useEffect(() => {
    apiFetch<Paginated<Creature>>('/creatures?page=1&size=1')
      .then((r) => setCreatureCount(r.total))
      .catch(() => setCreatureCount(0))

    apiFetch<Paginated<Arena>>('/arenas?page=1&size=1')
      .then((r) => setArenaCount(r.total))
      .catch(() => setArenaCount(0))
  }, [])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.greeting}>
        Bem-vindo, <strong>{user?.username}</strong>! Prepare suas criaturas para a batalha.
      </p>

      <div className={styles.cards}>
        <div className={styles.card}>
          <div className={styles.cardIcon}>🐉</div>
          <div className={styles.cardLabel}>Criaturas</div>
          <div className={styles.cardValue}>{creatureCount ?? '...'}</div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardIcon}>🏟️</div>
          <div className={styles.cardLabel}>Arenas</div>
          <div className={styles.cardValue}>{arenaCount ?? '...'}</div>
        </div>
      </div>

      <div className={styles.actions}>
        <Link to="/criaturas/nova" className={styles.actionLink}>+ Nova Criatura</Link>
        <Link to="/arenas/nova" className={styles.actionLink}>+ Nova Arena</Link>
      </div>
    </div>
  )
}
