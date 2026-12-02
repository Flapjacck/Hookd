import { Link } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Download, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { getTrackDownloadUrl } from '../api/tracks'
import { usePlayer } from '../context/usePlayer'
import SoundWave from './SoundWave'

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

export default function GlobalPlayerBar() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    seek,
    setVolume,
    toggleMute,
    closePlayer,
  } = usePlayer()

  const progress = duration > 0 ? currentTime / duration : 0

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto flex max-w-5xl flex-wrap items-center gap-4 rounded-2xl border border-rule bg-card/95 px-4 py-3 backdrop-blur-xl shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)]">
            {/* Play/Pause + Track Info */}
            <div className="flex items-center gap-3 min-w-0 w-full sm:w-56 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="cursor-pointer flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-hook text-paper shadow-[0_6px_20px_-4px_rgba(228,255,58,0.45)] hover:brightness-95 transition"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-0.5" />
                )}
              </motion.button>

              <div className="min-w-0 flex-1">
                <Link
                  to={`/tracks/${currentTrack.id}`}
                  className="block truncate font-serif text-lg leading-tight text-ink hover:text-hook transition-colors"
                >
                  {currentTrack.title}
                </Link>
                <Link
                  to={`/users/${currentTrack.owner.id}`}
                  className="block truncate text-xs text-muted hover:text-ink transition-colors"
                >
                  {currentTrack.owner.displayName}
                </Link>
              </div>
            </div>

            {/* Interactive Live Waveform Scrubber */}
            <div className="flex flex-1 items-center gap-3 min-w-[200px]">
              <span className="tabular font-mono text-[11px] text-muted w-9 text-right shrink-0">
                {formatTime(currentTime)}
              </span>
              <div className="flex-1">
                <SoundWave
                  live
                  playing={isPlaying}
                  bars={44}
                  height={32}
                  progress={progress}
                  seed={currentTrack.id}
                  onSeek={(ratio) => {
                    if (duration > 0) seek(ratio * duration)
                  }}
                />
              </div>
              <span className="tabular font-mono text-[11px] text-muted w-9 shrink-0">
                {formatTime(duration)}
              </span>
            </div>

            {/* Volume + Download + Dismiss */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="w-20 accent-hook cursor-pointer"
              />
              <a
                href={getTrackDownloadUrl(currentTrack.id)}
                download
                aria-label="Download track"
                className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink transition-colors"
              >
                <Download className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={closePlayer}
                aria-label="Close player"
                className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface hover:text-alert transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
