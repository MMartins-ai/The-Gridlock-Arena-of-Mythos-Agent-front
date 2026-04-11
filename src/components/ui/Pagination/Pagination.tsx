import styles from './Pagination.module.css'

interface PaginationProps {
  page: number
  pages: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pages, onPageChange }: PaginationProps) {
  if (pages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Paginação">
      <button className={styles.btn} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        ← Anterior
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          className={`${styles.btn} ${p === page ? styles.active : ''}`}
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      <button className={styles.btn} disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
        Próxima →
      </button>
    </nav>
  )
}
