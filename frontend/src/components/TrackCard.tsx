import { useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  getTrackStreamUrl,
  recordPlay,
  type Track,
} from '../api/tracks'
import LikeButton from './LikeButton'
import SoundWave from './SoundWave'

interface TrackCardProps {
  track: Track
}

export default function TrackCard({ track }: TrackCardProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const hasRecordedPlay = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playCount, setPlayCount] = useState(track.playCount)
  const [likeCount, setLikeCount] = useState(track.likeCount)

  const formattedDate = new Date(track.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return

    if (audio.paused) {
      void audio.play()
    } else {
      audio.pause()
    }
  }

  function handlePlay() {
    setIsPlaying(true)
    if (hasRecordedPlay.current) return
    hasRecordedPlay.current = true
    recordPlay(track.id)
      .then((res) => setPlayCount(res.playCount))
      .catch(() => {})
  }

  return (
    <article className="group rounded-lg border-2 border-ink bg-card p-5 shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5">
      <audio
        ref={audioRef}
        preload="none"
        src={getTrackStreamUrl(track.id)}
        onPlay={handlePlay}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
            className={`cursor-pointer shrink-0 mt-0.5 flex h-10 w-10 items-center justify-center rounded-md border-2 border-ink font-mono text-xs font-bold shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] transition-colors ${
              isPlaying
                ? 'bg-signal text-paper'
                : 'bg-paper text-ink hover:bg-signal hover:text-paper'
            }`}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>

          <div className="min-w-0 flex-1">
            <Link
              to={`/tracks/${track.id}`}
              className="block font-serif text-2xl text-ink tracking-tight truncate group-hover:text-signal transition-colors"
            >
              {track.title}
            </Link>
            <p className="mt-0.5 text-xs text-muted font-sans">
              by{' '}
              <Link
                to={`/users/${track.owner.id}`}
                className="font-semibold text-ink hover:text-signal hover:underline"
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

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-rule pt-3">
        <SoundWave playing={isPlaying} bars={14} />

        <div className="flex items-center gap-3 text-[11px] text-muted font-mono">
          <span>
            {playCount} {playCount === 1 ? 'play' : 'plays'}
          </span>
          <span>{formattedDate}</span>
          <Link
            to={`/tracks/${track.id}`}
            className="font-bold uppercase tracking-wider text-signal hover:underline"
          >
            Open &rarr;
          </Link>
        </div>
      </div>
    </article>
  )
}
