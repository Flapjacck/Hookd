import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Heart, Home, Search, Upload, User, X } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import Logo from './Logo'

export default function Header() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (trimmed.length === 0) {
      navigate('/search')
      return
    }
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  const navClass = (path: string) =>
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
      location.pathname === path
        ? 'bg-surface text-hook'
        : 'text-muted hover:bg-surface/60 hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface border border-rule group-hover:border-hook/60 transition-colors">
            <Logo className="h-5 w-5 text-hook" />
          </div>
          <span className="font-serif text-2xl tracking-tight text-ink">
            HOOKD
          </span>
        </Link>

        {/* Always-accessible Search Bar */}
        <form
          onSubmit={handleSearch}
          className="relative flex-1 min-w-[180px] max-w-md order-3 sm:order-2 w-full sm:w-auto"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tracks or creators..."
            aria-label="Search tracks or creators"
            className="w-full rounded-full border border-rule bg-card py-1.5 pl-9 pr-9 text-xs text-ink placeholder:text-muted/80 focus:border-signal focus:bg-surface focus:outline-none transition-colors"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="cursor-pointer absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 rounded border border-rule bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
              /
            </kbd>
          )}
        </form>

        {/* Nav + Profile */}
        <nav className="flex items-center gap-1 sm:gap-1.5 order-2 sm:order-3">
          <Link to="/" className={navClass('/')}>
            <Home className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Home</span>
          </Link>
          <Link to="/upload" className={navClass('/upload')}>
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Upload</span>
          </Link>
          <Link to="/likes" className={navClass('/likes')}>
            <Heart className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Likes</span>
          </Link>
          <Link to="/search" className={navClass('/search')}>
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Explore</span>
          </Link>

          <div className="mx-1 h-4 w-px bg-rule" aria-hidden="true" />

          {user ? (
            <Link
              to={`/users/${user.id}`}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === `/users/${user.id}` ||
                location.pathname === '/me'
                  ? 'border-hook/70 bg-surface text-hook'
                  : 'border-rule bg-card text-ink hover:border-ink/40 hover:bg-surface'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-hook px-3.5 py-1.5 text-xs font-semibold text-paper hover:brightness-95 transition"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
