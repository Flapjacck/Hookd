interface PasswordAuditProps {
  isLengthValid: boolean
  hasLetters: boolean
  hasNumberOrSymbol: boolean
  isMatchValid: boolean
  hasStartedPassword: boolean
  confirmPasswordLength: number
}

export default function PasswordAudit({
  isLengthValid,
  hasLetters,
  hasNumberOrSymbol,
  isMatchValid,
  hasStartedPassword,
  confirmPasswordLength,
}: PasswordAuditProps) {
  const checks = [isLengthValid, hasLetters, hasNumberOrSymbol, isMatchValid]
  const score = checks.filter(Boolean).length

  function getBarColor() {
    if (score === 0) return 'bg-rule'
    if (score <= 2) return 'bg-alert'
    if (score === 3) return 'bg-hook'
    return 'bg-signal'
  }

  function getScoreLabel() {
    if (!hasStartedPassword) return 'Awaiting input...'
    if (score === 1) return 'Weak — add required elements'
    if (score === 2) return 'Fair — keep going'
    if (score === 3) return 'Strong — match confirmation'
    return 'Optimal security'
  }

  return (
    <div className="rounded-md border-2 border-rule bg-paper/60 p-4 transition-all">
      <div className="flex items-center justify-between mb-2">
        <span className="label text-[10px] text-ink font-bold">
          PASSWORD INTEGRITY
        </span>
        <span className="text-[11px] font-mono text-muted">{getScoreLabel()}</span>
      </div>

      {/* Dynamic Animated Strength Gauge */}
      <div className="h-1.5 w-full rounded-full bg-rule/50 overflow-hidden mb-3.5">
        <div
          className={`h-full transition-all duration-300 ease-out ${getBarColor()}`}
          style={{ width: `${(score / 4) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div
          className={`flex items-center gap-1.5 rounded px-2 py-1 transition-all ${
            isLengthValid
              ? 'bg-signal/10 text-signal font-semibold scale-[1.02]'
              : hasStartedPassword
              ? 'text-muted'
              : 'text-muted/70'
          }`}
        >
          <span className="text-sm">{isLengthValid ? '✓' : '○'}</span>
          <span>8–72 characters</span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded px-2 py-1 transition-all ${
            hasLetters
              ? 'bg-signal/10 text-signal font-semibold scale-[1.02]'
              : 'text-muted/70'
          }`}
        >
          <span className="text-sm">{hasLetters ? '✓' : '○'}</span>
          <span>Contains letters</span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded px-2 py-1 transition-all ${
            hasNumberOrSymbol
              ? 'bg-signal/10 text-signal font-semibold scale-[1.02]'
              : 'text-muted/70'
          }`}
        >
          <span className="text-sm">{hasNumberOrSymbol ? '✓' : '○'}</span>
          <span>Number / symbol</span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded px-2 py-1 transition-all ${
            isMatchValid
              ? 'bg-signal/10 text-signal font-semibold scale-[1.02]'
              : confirmPasswordLength > 0
              ? 'bg-alert/10 text-alert font-medium'
              : 'text-muted/70'
          }`}
        >
          <span className="text-sm">{isMatchValid ? '✓' : '○'}</span>
          <span>Passwords match</span>
        </div>
      </div>
    </div>
  )
}
