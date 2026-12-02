interface SoundWaveProps {
  playing?: boolean
  bars?: number
}

export default function SoundWave({
  playing = false,
  bars = 16,
}: SoundWaveProps) {
  return (
    <div
      className="flex items-end gap-0.5 h-5"
      aria-hidden="true"
    >
      {Array.from({ length: bars }, (_, i) => {
        const baseHeight = 25 + ((i * 37) % 65)
        return (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-300 ${
              playing
                ? 'bg-signal animate-pulse'
                : 'bg-ink/25'
            }`}
            style={{
              height: playing ? `${35 + ((i * 29) % 65)}%` : `${baseHeight}%`,
              animationDelay: `${(i % 5) * 120}ms`,
            }}
          />
        )
      })}
    </div>
  )
}
