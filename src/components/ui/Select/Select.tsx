import type { ComponentPropsWithoutRef } from 'react'
import styles from './Select.module.css'

interface SelectProps extends ComponentPropsWithoutRef<'select'> {
  label?: string
  error?: string
  options: Array<{ value: string; label: string }>
}

export function Select({ label, error, options, ...rest }: SelectProps) {
  const id = rest.id ?? rest.name
  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <select className={styles.select} id={id} aria-invalid={!!error} {...rest}>
        <option value="">Selecione...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}
