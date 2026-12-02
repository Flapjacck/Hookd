import { useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import Logo from '../components/Logo'
import ProfileEditForm from '../components/ProfileEditForm'
import ChangePasswordForm from '../components/ChangePasswordForm'

export default function MePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Top Masthead & Account Overview */}
        <div className="rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-ink pb-6">
            <div className="flex items-start gap-4">
              <div className="rounded-lg border-2 border-ink bg-paper p-3 shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]">
                <Logo className="h-10 w-10 text-signal" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="label hook-mark text-[10px]">
                    PRIVATE PASSPORT
                  </span>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-signal" />
                  </span>
                </div>
                <h1 className="text-4xl font-serif text-ink tracking-tight">
                  {user.displayName}
                </h1>
                <p className="text-xs text-muted font-sans mt-0.5">
                  Registered Identity: <span className="font-mono text-ink font-semibold">{user.email}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded border-2 border-ink bg-paper px-3 py-1 font-mono text-xs uppercase tracking-wider text-ink font-bold shadow-[2px_2px_0px_0px_rgba(17,17,17,1)]">
                Role: {user.role}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="cursor-pointer rounded border-2 border-ink bg-paper px-3 py-1 font-mono text-xs uppercase tracking-wider text-alert font-bold shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] hover:bg-alert hover:text-paper transition-colors"
              >
                Log out
              </button>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded border border-rule bg-paper/60 p-3">
              <dt className="label text-muted mb-1">Account UUID</dt>
              <dd className="font-mono text-ink text-[11px] break-all">{user.id}</dd>
            </div>
            <div className="rounded border border-rule bg-paper/60 p-3">
              <dt className="label text-muted mb-1">Email Privacy</dt>
              <dd className="text-ink font-medium">Never visible on public profiles or tracks</dd>
            </div>
            <div className="rounded border border-rule bg-paper/60 p-3">
              <dt className="label text-muted mb-1">Member Since</dt>
              <dd className="text-ink font-medium">
                {new Date(user.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </dd>
            </div>
          </dl>
        </div>

        {/* Action Forms Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <ProfileEditForm />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  )
}
