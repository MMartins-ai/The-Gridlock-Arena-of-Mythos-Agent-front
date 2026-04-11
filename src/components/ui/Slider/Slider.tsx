import styles from './Slider.module.css'

interface SliderProps {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
}

export function Slider({ label, value, min = 1, max = 10, onChange }: SliderProps) {
  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>{label}</label>
      <div className={styles.row}>
        <input
          type="range"
          className={styles.input}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
        />
        <span className={styles.value}>{value}</span>
      </div>
    </div>
  )
}
