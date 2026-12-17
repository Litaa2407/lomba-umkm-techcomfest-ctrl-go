import { useState, type InputHTMLAttributes } from 'react'

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id: string
  label: string
  error?: string
}

export function Input({
  id,
  label,
  error,
  className = '',
  type,
  ...inputProps
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [inputProps['aria-describedby'], errorId]
    .filter(Boolean)
    .join(' ')

  const input = (
    <input
      className={['field__input', isPassword && 'field__input--password', className]
        .filter(Boolean)
        .join(' ')}
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      type={isPassword && showPassword ? 'text' : type}
      {...inputProps}
    />
  )

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {isPassword ? (
        <div className="field__control">
          {input}
          <button
            aria-controls={id}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
            className="field__reveal"
            onClick={() => setShowPassword((shown) => !shown)}
            title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            type="button"
          >
            <EyeIcon crossed={showPassword} />
          </button>
        </div>
      ) : (
        input
      )}
      {error && (
        <p className="field__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

// An open eye while the password is hidden ("show it"), a crossed-out eye
// while it is visible ("hide it again")
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M3 3l18 18" />}
    </svg>
  )
}
