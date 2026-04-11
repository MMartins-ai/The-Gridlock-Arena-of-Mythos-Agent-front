import type { Creature } from '@/types/creature'
import { Button } from '@/components/ui/Button/Button'
import styles from './CreatureCard.module.css'

interface CreatureCardProps {
  creature: Creature
  onEdit?: () => void
  onDelete?: () => void
}

export function CreatureCard({ creature, onEdit, onDelete }: CreatureCardProps) {
  return (
    <div className={styles.card}>
      <span className={styles.icon}>{creature.icon}</span>
      <div className={styles.info}>
        <div className={styles.name}>{creature.name}</div>
        <div className={styles.meta}>
          <span>⚡ Poder: {creature.power}</span>
          <span>📍 ({creature.start_col}, {creature.start_row})</span>
        </div>
      </div>
      <div className={styles.actions}>
        {onEdit && (
          <Button variant="secondary" onClick={onEdit}>
            Editar
          </Button>
        )}
        {onDelete && (
          <Button variant="danger" onClick={onDelete}>
            Excluir
          </Button>
        )}
      </div>
    </div>
  )
}
