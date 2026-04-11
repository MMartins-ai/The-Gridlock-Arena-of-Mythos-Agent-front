import styles from './EmojiPicker.module.css'

const CREATURE_EMOJIS = ['🐉', '🦊', '🐺', '🦅', '🐍', '🦁', '🐲', '🦇', '🐙', '🦑', '🐋', '🦈', '🐊', '🦂', '🕷️', '🐢', '🦎', '🐅', '🦍', '🐘']

interface EmojiPickerProps {
  value: string
  onChange: (emoji: string) => void
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  return (
    <div>
      <span className={styles.label}>Ícone da criatura</span>
      <div className={styles.picker} role="radiogroup" aria-label="Escolha um ícone">
        {CREATURE_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            className={`${styles.emoji} ${value === emoji ? styles.selected : ''}`}
            onClick={() => onChange(emoji)}
            role="radio"
            aria-checked={value === emoji}
            aria-label={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}
