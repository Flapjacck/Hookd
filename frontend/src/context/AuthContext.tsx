import {
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import {
  apiFetch,
  setAccessToken as setClientAccessToken,
  setOnUnauthorized,
} from '../api/client'
import type { AuthResponse, User } from '../types/auth'
import { AuthContext } from './useAuth'
import Logo from '../components/Logo'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const handleAuthSuccess = useCallback((data: AuthResponse) => {
    setClientAccessToken(data.accessToken)
    setToken(data.accessToken)
    setUser(data.user)
  }, [])

  const handleAuthClear = useCallback(() => {
    setClientAccessToken(null)
    setToken(null)
    setUser(null)
  }, [])

  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const data = await apiFetch<AuthResponse>('/api/auth/refresh', {
        method: 'POST',
      })
      handleAuthSuccess(data)
      return true
    } catch {
      handleAuthClear()
      return false
    }
  }, [handleAuthSuccess, handleAuthClear])

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await apiFetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      handleAuthSuccess(data)
    },
    [handleAuthSuccess]
  )

  const signup = useCallback(
    async (email: string, password: string, displayName: string) => {
      const data = await apiFetch<AuthResponse>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, displayName }),
      })
      handleAuthSuccess(data)
    },
    [handleAuthSuccess]
  )

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } finally {
      handleAuthClear()
    }
  }, [handleAuthClear])

  const updateProfile = useCallback(
    async (fields: { displayName?: string; bio?: string }): Promise<User> => {
      const updatedUser = await apiFetch<User>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify(fields),
      })
      setUser(updatedUser)
      return updatedUser
    },
    []
  )

  useEffect(() => {
    setOnUnauthorized(() => {
      handleAuthClear()
    })

    let isMounted = true
    void (async () => {
      await refresh()
      if (isMounted) {
        setIsLoading(false)
      }
    })()

    return () => {
      isMounted = false
      setOnUnauthorized(null)
    }
  }, [refresh, handleAuthClear])

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper text-ink p-6">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Logo className="h-12 w-12 text-ink" />
          <h1 className="text-3xl font-serif tracking-tight">Hookd</h1>
          <span className="label text-muted">Loading session...</span>
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        signup,
        logout,
        refresh,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
export default AuthProvider
