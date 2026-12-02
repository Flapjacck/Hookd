import { Link, useNavigate } from 'react-router'
import { ArrowUpRight, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import MeActivitySummary from '../components/MeActivitySummary'
import ProfileEditForm from '../components/ProfileEditForm'
import ChangePasswordForm from '../components/ChangePasswordForm'

export default function MePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Account Studio Passport */}
        <div className="studio-panel p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-rule pb-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-serif text-ink tracking-[-0.02em]">
                {user.displayName}
              </h1>
              <p className="mt-1.5 text-sm text-muted">
                Private account settings &bull;{' '}
                <span className="font-mono text-ink/90">{user.email}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-3 py-1.5 font-mono text-xs uppercase text-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-hook" />
                {user.role}
              </span>
              <Link
                to={`/users/${user.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors"
              >
                Public profile
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-alert/40 bg-alert/10 px-3.5 py-1.5 text-xs font-medium text-alert hover:bg-alert hover:text-paper transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log out
              </button>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-rule/70 bg-paper/60 p-3.5">
              <dt className="text-muted mb-1">Account UUID</dt>
              <dd className="font-mono text-ink text-[11px] break-all">
                {user.id}
              </dd>
            </div>
            <div className="rounded-xl border border-rule/70 bg-paper/60 p-3.5">
              <dt className="text-muted mb-1">Email Privacy</dt>
              <dd className="text-ink font-medium">
                Private — never shown on public pages
              </dd>
            </div>
            <div className="rounded-xl border border-rule/70 bg-paper/60 p-3.5">
              <dt className="text-muted mb-1">Member Since</dt>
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

        {/* Likes & Follow Details */}
        <MeActivitySummary userId={user.id} />

        {/* Edit Profile & Security Forms */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <ProfileEditForm />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  )
}
