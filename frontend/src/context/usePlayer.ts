import { createContext, useContext } from 'react'
import type { Track } from '../api/tracks'

export interface PlayerContextValue {
  currentTrack: Track | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  playCounts: Record<string, number>
  playTrack: (track: Track) => void
  togglePlay: () => void
  seek: (time: number) => void
  setVolume: (vol: number) => void
  toggleMute: () => void
  closePlayer: () => void
  getFrequencyData: () => Uint8Array | null
}

export const PlayerContext = createContext<PlayerContextValue | null>(null)

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext)
  if (!ctx) {
    throw new Error('usePlayer must be used within PlayerProvider')
  }
  return ctx
}
