import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { apiFetch, ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'
import PasswordAudit from './PasswordAudit'

export default function ChangePasswordForm() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isLengthValid = newPassword.length >= 8 && newPassword.length <= 72
  const hasLetters = /[a-zA-Z]/.test(newPassword)
  const hasNumberOrSymbol = /[\d\W_]/.test(newPassword)
  const isMatchValid = newPassword.length > 0 && newPassword === confirmPassword
  const hasStartedPassword = newPassword.length > 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!currentPassword) {
      setError('Enter your current password.')
      return
    }
    if (!isLengthValid) {
      setError('New password must be between 8 and 72 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      await apiFetch('/api/me/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      await logout()
      navigate('/login', {
        replace: true,
        state: {
          notice: 'Password updated. Sign in with your new password.',
        },
      })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to change password. Check your connection.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="studio-panel p-6">
      <div className="flex items-start justify-between border-b border-rule pb-4 mb-5">
        <div>
          <h2 className="text-2xl font-serif text-ink">Password & Security</h2>
          <p className="mt-1 text-xs text-muted">
            Updating your password revokes other active sessions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
          className="cursor-pointer rounded-lg border border-rule bg-surface p-2 text-muted hover:text-ink transition-colors"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {error && (
        <div
          className="mb-4 rounded-xl border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-xs text-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label
            htmlFor="currentPassword"
            className="block text-xs font-medium text-muted mb-1.5"
          >
            Current password
          </label>
          <input
            id="currentPassword"
            type={showPassword ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="block text-xs font-medium text-muted mb-1.5"
          >
            New password
          </label>
          <input
            id="newPassword"
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="confirmNewPassword"
            className="block text-xs font-medium text-muted mb-1.5"
          >
            Confirm new password
          </label>
          <input
            id="confirmNewPassword"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
          />
        </div>

        {hasStartedPassword && (
          <PasswordAudit
            isLengthValid={isLengthValid}
            hasLetters={hasLetters}
            hasNumberOrSymbol={hasNumberOrSymbol}
            isMatchValid={isMatchValid}
            hasStartedPassword={hasStartedPassword}
            confirmPasswordLength={confirmPassword.length}
          />
        )}

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !currentPassword ||
            !isLengthValid ||
            !isMatchValid
          }
          className="w-full cursor-pointer rounded-full bg-signal px-5 py-2.5 text-xs font-semibold text-ink hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Updating...' : 'Update password'}
        </button>
      </form>
    </section>
  )
}
