import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  getTrackStreamUrl,
  recordPlay,
  type Track,
} from '../api/tracks'
import { PlayerContext } from './usePlayer'

interface PlayerProviderProps {
  children: ReactNode
}

export function PlayerProvider({ children }: PlayerProviderProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null)
  const recordedIdsRef = useRef<Set<string>>(new Set())

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(0.85)
  const [isMuted, setIsMuted] = useState(false)
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({})

  const ensureAnalyser = useCallback(() => {
    const audio = audioRef.current
    if (!audio || analyserRef.current) return
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const source = ctx.createMediaElementSource(audio)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 64
      analyser.smoothingTimeConstant = 0.78
      source.connect(analyser)
      analyser.connect(ctx.destination)
      audioCtxRef.current = ctx
      analyserRef.current = analyser
      freqBufferRef.current = new Uint8Array(analyser.frequencyBinCount)
    } catch {
      // Fallback gracefully to procedural visualizer when Web Audio cannot attach.
    }
  }, [])

  const getFrequencyData = useCallback((): Uint8Array | null => {
    const analyser = analyserRef.current
    const buf = freqBufferRef.current
    if (!analyser || !buf) return null
    analyser.getByteFrequencyData(buf)
    return buf
  }, [])

  const playTrack = useCallback(
    (track: Track) => {
      const audio = audioRef.current
      if (!audio) return

      if (currentTrack?.id === track.id) {
        if (audio.paused) {
          ensureAnalyser()
          if (audioCtxRef.current?.state === 'suspended') {
            void audioCtxRef.current.resume()
          }
          void audio.play()
        } else {
          audio.pause()
        }
        return
      }

      setCurrentTrack(track)
      setCurrentTime(0)
      setDuration(0)
      audio.src = getTrackStreamUrl(track.id)
      audio.load()
      ensureAnalyser()
      if (audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume()
      }
      void audio.play()
    },
    [currentTrack?.id, ensureAnalyser]
  )

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return
    if (audio.paused) {
      ensureAnalyser()
      if (audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume()
      }
      void audio.play()
    } else {
      audio.pause()
    }
  }, [currentTrack, ensureAnalyser])

  const seek = useCallback((time: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(time)) return
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || 0))
    setCurrentTime(audio.currentTime)
  }, [])

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol))
    setVolumeState(clamped)
    setIsMuted(clamped === 0)
    if (audioRef.current) {
      audioRef.current.volume = clamped
      audioRef.current.muted = clamped === 0
    }
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev
      if (audioRef.current) audioRef.current.muted = next
      return next
    })
  }, [])

  const closePlayer = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    setCurrentTrack(null)
    setIsPlaying(false)
    setCurrentTime(0)
    setDuration(0)
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  function handlePlay() {
    setIsPlaying(true)
    if (!currentTrack || recordedIdsRef.current.has(currentTrack.id)) return
    recordedIdsRef.current.add(currentTrack.id)
    recordPlay(currentTrack.id)
      .then((res) => {
        setPlayCounts((prev) => ({
          ...prev,
          [currentTrack.id]: res.playCount,
        }))
        setCurrentTrack((prev) =>
          prev && prev.id === currentTrack.id
            ? { ...prev, playCount: res.playCount }
            : prev
        )
      })
      .catch(() => {})
  }

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        playCounts,
        playTrack,
        togglePlay,
        seek,
        setVolume,
        toggleMute,
        closePlayer,
        getFrequencyData,
      }}
    >
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="metadata"
        onPlay={handlePlay}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
      />
      {children}
    </PlayerContext.Provider>
  )
}
