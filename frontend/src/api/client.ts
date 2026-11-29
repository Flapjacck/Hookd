export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

// Access token resides strictly in application memory (never local/session storage).
let inMemoryAccessToken: string | null = null
let onUnauthorizedCallback: (() => void) | null = null
let activeRefreshPromise: Promise<string | null> | null = null

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken
}

export function setOnUnauthorized(callback: (() => void) | null): void {
  onUnauthorizedCallback = callback
}

// Request deduping for token refresh to avoid concurrent refresh collisions.
export async function refreshSessionToken(): Promise<string | null> {
  if (activeRefreshPromise) {
    return activeRefreshPromise
  }

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })

      if (!res.ok) {
        setAccessToken(null)
        onUnauthorizedCallback?.()
        return null
      }

      const data = (await res.json()) as { accessToken: string }
      setAccessToken(data.accessToken)
      return data.accessToken
    } catch {
      setAccessToken(null)
      onUnauthorizedCallback?.()
      return null
    } finally {
      activeRefreshPromise = null
    }
  })()

  return activeRefreshPromise
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const headers = new Headers(options.headers || {})

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  if (inMemoryAccessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryAccessToken}`)
  }

  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
    headers,
  }

  let res = await fetch(url, fetchOptions)

  const isAuthRoute =
    url.startsWith('/api/auth/login') ||
    url.startsWith('/api/auth/signup') ||
    url.startsWith('/api/auth/refresh') ||
    url.startsWith('/api/auth/logout')

  // On 401 from protected routes, attempt a single refresh and retry
  if (res.status === 401 && !isAuthRoute) {
    const newToken = await refreshSessionToken()
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`)
      res = await fetch(url, { ...fetchOptions, headers })
    }
  }

  if (res.status === 204) {
    return null as T
  }

  if (!res.ok) {
    let errorData: unknown = null
    try {
      errorData = await res.json()
    } catch {
      // Non-JSON error payload
    }
    const message =
      typeof errorData === 'object' &&
      errorData !== null &&
      'error' in errorData &&
      typeof (errorData as { error: unknown }).error === 'string'
        ? (errorData as { error: string }).error
        : res.statusText || `Request failed with status ${res.status}`

    throw new ApiError(res.status, message, errorData)
  }

  return (await res.json()) as T
}
