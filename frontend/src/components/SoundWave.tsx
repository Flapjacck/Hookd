import { useEffect, useRef, type MouseEvent } from 'react'
import { usePlayer } from '../context/usePlayer'

interface SoundWaveProps {
  playing?: boolean
  live?: boolean
  bars?: number
  height?: number
  progress?: number
  seed?: string
  onSeek?: (ratio: number) => void
}

function hashBar(seed: string, index: number): number {
  let h = 2166136261 ^ index
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return 0.24 + (Math.abs(h) % 72) / 100
}

export default function SoundWave({
  playing = false,
  live = false,
  bars = 32,
  height = 28,
  progress = 0,
  seed = 'hookd',
  onSeek,
}: SoundWaveProps) {
  const { getFrequencyData } = usePlayer()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let phase = 0

    const draw = () => {
      const dpr = window.devicePixelRatio || 1
      const width = canvas.clientWidth
      const h = canvas.clientHeight
      if (width === 0 || h === 0) return

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(h * dpr)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, h)

      const freq = live && playing ? getFrequencyData() : null
      const gap = 3
      const barWidth = Math.max(2, (width - gap * (bars - 1)) / bars)
      phase += 0.09

      for (let i = 0; i < bars; i++) {
        const ratio = i / bars
        const base = hashBar(seed, i)
        let amp = base

        if (playing) {
          if (freq && freq.length > 0) {
            const bin = Math.min(freq.length - 1, Math.floor((i / bars) * (freq.length * 0.75)))
            const liveVal = freq[bin] / 255
            const organic = 0.22 + 0.35 * Math.abs(Math.sin(phase + i * 0.45))
            amp = Math.max(0.18, liveVal > 0.02 ? liveVal * 0.92 + 0.12 : organic * base + 0.2)
          } else {
            amp = Math.min(1, 0.25 + 0.7 * Math.abs(Math.sin(phase + i * 0.5)) * base + 0.15)
          }
        }

        const barH = Math.max(3, amp * (h - 2))
        const x = i * (barWidth + gap)
        const y = (h - barH) / 2

        const isPlayed = progress > 0 && ratio <= progress
        if (playing && amp > 0.78) {
          ctx.fillStyle = '#e4ff3a'
        } else if (isPlayed) {
          ctx.fillStyle = '#2d3cff'
        } else if (playing) {
          ctx.fillStyle = 'rgba(45, 60, 255, 0.78)'
        } else {
          ctx.fillStyle = 'rgba(243, 238, 228, 0.18)'
        }

        ctx.beginPath()
        ctx.roundRect(x, y, barWidth, barH, 999)
        ctx.fill()
      }

      if (playing) {
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [playing, live, bars, progress, seed, getFrequencyData])

  function handleClick(e: MouseEvent<HTMLCanvasElement>) {
    if (!onSeek) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    onSeek(ratio)
  }

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      style={{ height: `${height}px` }}
      className={`block w-full ${onSeek ? 'cursor-pointer' : ''}`}
      aria-hidden={!onSeek}
      role={onSeek ? 'slider' : undefined}
      aria-label={onSeek ? 'Seek audio position' : undefined}
      aria-valuemin={onSeek ? 0 : undefined}
      aria-valuemax={onSeek ? 100 : undefined}
      aria-valuenow={onSeek ? Math.round(progress * 100) : undefined}
    />
  )
}
