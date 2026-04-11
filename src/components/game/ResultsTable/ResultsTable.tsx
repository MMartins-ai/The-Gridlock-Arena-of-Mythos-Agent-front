import type { RankedScore } from '@/types/battle'
import { formatScore } from '@/utils/format'
import styles from './ResultsTable.module.css'

interface ResultsTableProps {
  scores: RankedScore[]
}

export function ResultsTable({ scores }: ResultsTableProps) {
  const rankClass = (rank: number) => {
    if (rank === 1) return styles.gold
    if (rank === 2) return styles.silver
    if (rank === 3) return styles.bronze
    return ''
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table} role="table">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col"></th>
            <th scope="col">Criatura</th>
            <th scope="col">Pontos</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((s) => (
            <tr key={s.rank}>
              <td className={`${styles.rank} ${rankClass(s.rank)}`}>{s.rank}º</td>
              <td className={styles.icon}>{s.icon}</td>
              <td className={styles.name}>{s.creature}</td>
              <td className={styles.score}>{formatScore(s.score)}</td>
              <td className={styles.status}>{s.is_alive ? '❤️' : '💀'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
