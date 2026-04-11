import { useState, type FormEvent } from 'react'
import { Input } from '@/components/ui/Input/Input'
import { Button } from '@/components/ui/Button/Button'
import { EmojiPicker } from '@/components/ui/EmojiPicker/EmojiPicker'
import { Slider } from '@/components/ui/Slider/Slider'
import { validateCreatureName, validatePower, validatePosition } from '@/utils/validation'
import type { CreatureCreate } from '@/types/creature'
import styles from './CreatureForm.module.css'

interface CreatureFormProps {
  initial?: Partial<CreatureCreate>
  onSubmit: (data: CreatureCreate) => Promise<void>
  loading?: boolean
  submitLabel?: string
}

export function CreatureForm({ initial, onSubmit, loading, submitLabel = 'Salvar' }: CreatureFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? '🐉')
  const [power, setPower] = useState(initial?.power ?? 5)
  const [posX, setPosX] = useState(initial?.start_col ?? 0)
  const [posY, setPosY] = useState(initial?.start_row ?? 0)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    const nameErr = validateCreatureName(name)
    const powerErr = validatePower(power)
    const posErr = validatePosition(posY, posX)
    if (nameErr) next.name = nameErr
    if (powerErr) next.power = powerErr
    if (posErr) next.position = posErr
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    await onSubmit({ name, icon, power, start_col: posX, start_row: posY })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.preview}>
        <span className={styles.previewIcon}>{icon}</span>
        <div className={styles.previewInfo}>
          <div className={styles.previewName}>{name || 'Nome da criatura'}</div>
          <div className={styles.previewMeta}>⚡ {power} | 📍 ({posX}, {posY})</div>
        </div>
      </div>

      <Input
        label="Nome"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />

      <EmojiPicker value={icon} onChange={setIcon} />
      <Slider label="Poder (1-10)" value={power} min={1} max={10} onChange={setPower} />

      <div>
        <span className={styles.gridLabel}>Posição inicial (clique na célula)</span>
        {errors.position && <p className={styles.error}>{errors.position}</p>}
        <div className={styles.grid} role="grid" aria-label="Grid de posição 5x5">
          {Array.from({ length: 25 }, (_, i) => {
            const x = i % 5
            const y = Math.floor(i / 5)
            const selected = x === posX && y === posY
            return (
              <button
                key={i}
                type="button"
                className={`${styles.cell} ${selected ? styles.cellSelected : ''}`}
                onClick={() => { setPosX(x); setPosY(y) }}
                aria-label={`Posição (${x}, ${y})`}
                aria-pressed={selected}
              >
                {selected ? icon : ''}
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.actions}>
        <Button type="submit" loading={loading}>{submitLabel}</Button>
      </div>
    </form>
  )
}
