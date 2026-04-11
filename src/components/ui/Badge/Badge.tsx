import styles from './Badge.module.css'

const STATUS_MAP: Record<string, { label: string; icon: string; className: string }> = {
  pending: { label: 'Pendente', icon: '🟡', className: styles.pending },
  running: { label: 'Em andamento', icon: '🟢', className: styles.running },
  finished: { label: 'Finalizada', icon: '🏁', className: styles.finished },
}

interface BadgeProps {
  status: string
}

export function Badge({ status }: BadgeProps) {
  const info = STATUS_MAP[status] ?? { label: status, icon: '⚪', className: '' }
  return (
    <span className={`${styles.badge} ${info.className}`}>
      {info.icon} {info.label}
    </span>
  )
}
