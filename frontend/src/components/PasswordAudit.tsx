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
  return (
    <div className="rounded border border-rule bg-paper/60 p-3.5">
      <span className="label text-[10px] text-muted block mb-2">
        PASSWORD INTEGRITY AUDIT
      </span>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div
          className={`flex items-center gap-1.5 font-medium transition-colors ${
            isLengthValid
              ? 'text-signal font-semibold'
              : hasStartedPassword
              ? 'text-muted'
              : 'text-muted/70'
          }`}
        >
          <span>{isLengthValid ? '●' : '○'}</span>
          <span>8–72 characters</span>
        </div>
        <div
          className={`flex items-center gap-1.5 font-medium transition-colors ${
            hasLetters ? 'text-signal font-semibold' : 'text-muted/70'
          }`}
        >
          <span>{hasLetters ? '●' : '○'}</span>
          <span>Includes letters</span>
        </div>
        <div
          className={`flex items-center gap-1.5 font-medium transition-colors ${
            hasNumberOrSymbol ? 'text-signal font-semibold' : 'text-muted/70'
          }`}
        >
          <span>{hasNumberOrSymbol ? '●' : '○'}</span>
          <span>Number / symbol</span>
        </div>
        <div
          className={`flex items-center gap-1.5 font-medium transition-colors ${
            isMatchValid
              ? 'text-signal font-semibold'
              : confirmPasswordLength > 0
              ? 'text-alert'
              : 'text-muted/70'
          }`}
        >
          <span>{isMatchValid ? '●' : '○'}</span>
          <span>Passwords match</span>
        </div>
      </div>
    </div>
  )
}
