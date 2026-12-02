import { Check, Circle } from 'lucide-react'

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
    if (score === 3) return 'bg-signal'
    return 'bg-hook'
  }

  function getScoreLabel() {
    if (!hasStartedPassword) return 'Awaiting input'
    if (score === 1) return 'Weak'
    if (score === 2) return 'Fair'
    if (score === 3) return 'Strong'
    return 'Ready'
  }

  const items = [
    { ok: isLengthValid, label: '8–72 characters', warn: false },
    { ok: hasLetters, label: 'Contains letters', warn: false },
    { ok: hasNumberOrSymbol, label: 'Number or symbol', warn: false },
    {
      ok: isMatchValid,
      label: 'Passwords match',
      warn: !isMatchValid && confirmPasswordLength > 0,
    },
  ]

  return (
    <div className="rounded-xl border border-rule bg-paper/70 p-3.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-ink">Password strength</span>
        <span className="font-mono text-[11px] text-muted">
          {getScoreLabel()}
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden mb-3">
        <div
          className={`h-full transition-all duration-300 ease-out ${getBarColor()}`}
          style={{ width: `${(score / 4) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-xs">
        {items.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors ${
              item.ok
                ? 'bg-hook/10 text-hook'
                : item.warn
                  ? 'bg-alert/10 text-alert'
                  : 'text-muted'
            }`}
          >
            {item.ok ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Circle className="h-3.5 w-3.5 shrink-0 opacity-60" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
