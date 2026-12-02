import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { ArrowUpRight, Headphones, Pause, Play } from 'lucide-react'
import type { Track } from '../api/tracks'
import { usePlayer } from '../context/usePlayer'
import LikeButton from './LikeButton'
import SoundWave from './SoundWave'

interface TrackCardProps {
  track: Track
}

export default function TrackCard({ track }: TrackCardProps) {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playCounts,
    playTrack,
    seek,
  } = usePlayer()
  const [likeCount, setLikeCount] = useState(track.likeCount)

  const isActive = currentTrack?.id === track.id
  const isThisPlaying = isActive && isPlaying
  const displayPlayCount = playCounts[track.id] ?? track.playCount
  const progress = isActive && duration > 0 ? currentTime / duration : 0

  const formattedDate = new Date(track.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`group rounded-2xl border p-5 transition-colors ${
        isActive
          ? 'border-signal/80 bg-card shadow-[0_18px_48px_-18px_rgba(45,60,255,0.4)]'
          : 'border-rule bg-card/85 hover:border-ink/30 hover:bg-card shadow-[0_12px_32px_-16px_rgba(0,0,0,0.65)]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => playTrack(track)}
            aria-label={
              isThisPlaying ? `Pause ${track.title}` : `Play ${track.title}`
            }
            className={`cursor-pointer shrink-0 mt-0.5 flex h-11 w-11 items-center justify-center rounded-full transition ${
              isThisPlaying
                ? 'bg-hook text-paper shadow-[0_8px_22px_-6px_rgba(228,255,58,0.5)]'
                : 'bg-surface border border-rule text-ink group-hover:border-signal group-hover:bg-signal group-hover:text-ink'
            }`}
          >
            {isThisPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current translate-x-0.5" />
            )}
          </motion.button>

          <div className="min-w-0 flex-1">
            <Link
              to={`/tracks/${track.id}`}
              className="block font-serif text-2xl leading-snug text-ink tracking-[-0.01em] truncate group-hover:text-hook transition-colors"
            >
              {track.title}
            </Link>
            <p className="mt-0.5 text-xs text-muted truncate">
              by{' '}
              <Link
                to={`/users/${track.owner.id}`}
                className="font-medium text-ink/90 hover:text-hook hover:underline underline-offset-4"
              >
                {track.owner.displayName}
              </Link>
            </p>
          </div>
        </div>

        <LikeButton
          trackId={track.id}
          likeCount={likeCount}
          onLikeCountChange={setLikeCount}
        />
      </div>

      {/* Interactive SoundWave */}
      <div className="mt-4 rounded-xl bg-paper/70 px-3 py-2 border border-rule/60">
        <SoundWave
          live={isActive}
          playing={isThisPlaying}
          bars={34}
          height={26}
          progress={progress}
          seed={track.id}
          onSeek={
            isActive
              ? (ratio) => {
                  if (duration > 0) seek(ratio * duration)
                }
              : () => playTrack(track)
          }
        />
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-3 text-xs text-muted">
        <div className="flex items-center gap-3 tabular">
          <span className="inline-flex items-center gap-1">
            <Headphones className="h-3.5 w-3.5 text-muted/80" />
            {displayPlayCount}
          </span>
          <span className="text-rule">&bull;</span>
          <span>{formattedDate}</span>
        </div>

        <Link
          to={`/tracks/${track.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted group-hover:text-ink transition-colors"
        >
          <span>Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </motion.article>
  )
}
