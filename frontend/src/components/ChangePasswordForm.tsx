import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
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

  // Real-time password validation
  const isLengthValid = newPassword.length >= 8 && newPassword.length <= 72
  const hasLetters = /[a-zA-Z]/.test(newPassword)
  const hasNumberOrSymbol = /[\d\W_]/.test(newPassword)
  const isMatchValid = newPassword.length > 0 && newPassword === confirmPassword
  const hasStartedPassword = newPassword.length > 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!currentPassword) {
      setError('Please provide your current password.')
      return
    }

    if (!isLengthValid) {
      setError('New password must be between 8 and 72 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match. Please verify.')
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
          notice: 'Password changed successfully. Please log in with your new password.',
        },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to update password. Please check your connection.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border-2 border-ink bg-card p-6 shadow-[6px_6px_0px_0px_rgba(17,17,17,1)]">
      <div className="border-b-2 border-ink pb-4 mb-5">
        <span className="label hook-mark text-[10px]">SECURITY DISPATCH</span>
        <h2 className="mt-1 text-2xl font-serif text-ink tracking-tight">
          Change Account Password
        </h2>
        <p className="text-xs text-muted">
          Updating your password will revoke all active device sessions.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border-l-4 border-alert bg-alert/10 p-3 text-xs text-ink font-medium"
        >
          <strong className="text-alert uppercase tracking-wider block mb-0.5">
            Security Notice
          </strong>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="current-pw" className="label text-ink">
              Current Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-[11px] font-mono text-muted hover:text-signal transition-colors"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <input
            id="current-pw"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2 text-sm text-ink focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="new-pw" className="block label text-ink mb-1.5">
            New Password
          </label>
          <input
            id="new-pw"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2 text-sm text-ink focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="confirm-pw" className="block label text-ink mb-1.5">
            Confirm New Password
          </label>
          <input
            id="confirm-pw"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`w-full rounded-md border-2 px-3.5 py-2 text-sm text-ink focus:bg-card focus:outline-none transition-all ${
              confirmPassword.length > 0 && !isMatchValid
                ? 'border-alert bg-alert/5 focus:border-alert'
                : 'border-rule bg-paper/50 focus:border-signal focus:shadow-[3px_3px_0px_0px_#2d3cff]'
            }`}
          />
        </div>

        <PasswordAudit
          isLengthValid={isLengthValid}
          hasLetters={hasLetters}
          hasNumberOrSymbol={hasNumberOrSymbol}
          isMatchValid={isMatchValid}
          hasStartedPassword={hasStartedPassword}
          confirmPasswordLength={confirmPassword.length}
        />

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !currentPassword ||
            !isLengthValid ||
            !isMatchValid
          }
          className="w-full cursor-pointer rounded-md bg-ink py-2.5 text-xs font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_#2d3cff] hover:bg-signal hover:shadow-[4px_4px_0px_0px_#111111] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#111111] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 transition-all"
        >
          {isSubmitting ? 'Updating Password...' : 'Update Password & Re-authenticate →'}
        </button>
      </form>
    </div>
  )
}
