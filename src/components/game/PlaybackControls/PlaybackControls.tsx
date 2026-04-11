import styles from './PlaybackControls.module.css'

interface PlaybackControlsProps {
  currentRound: number
  totalRounds: number
  autoPlay: boolean
  speed: number
  onFirst: () => void
  onPrev: () => void
  onNext: () => void
  onLast: () => void
  onToggleAutoPlay: () => void
  onSpeedChange: (speed: number) => void
}

export function PlaybackControls({
  currentRound,
  totalRounds,
  autoPlay,
  speed,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onToggleAutoPlay,
  onSpeedChange,
}: PlaybackControlsProps) {
  const isFirst = currentRound === 0
  const isLast = currentRound >= totalRounds - 1

  return (
    <div className={styles.controls} role="toolbar" aria-label="Controles de reprodução">
      <div className={styles.navButtons}>
        <button className={styles.btn} onClick={onFirst} disabled={isFirst} aria-label="Primeiro round">⏮</button>
        <button className={styles.btn} onClick={onPrev} disabled={isFirst} aria-label="Round anterior">⏪</button>
        <button className={styles.btn} onClick={onToggleAutoPlay} aria-label={autoPlay ? 'Pausar' : 'Reproduzir'}>
          {autoPlay ? '⏸' : '▶️'}
        </button>
        <button className={styles.btn} onClick={onNext} disabled={isLast} aria-label="Próximo round">⏩</button>
        <button className={styles.btn} onClick={onLast} disabled={isLast} aria-label="Último round">⏭</button>
      </div>

      <span className={styles.roundInfo}>
        Round {currentRound + 1} / {totalRounds}
      </span>

      <div className={styles.speedControl}>
        <span className={styles.speedLabel}>Velocidade</span>
        <input
          type="range"
          className={styles.speedSlider}
          min={200}
          max={2000}
          step={100}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          aria-label="Velocidade de reprodução"
        />
        <span className={styles.speedLabel}>{speed}ms</span>
      </div>
    </div>
  )
}
