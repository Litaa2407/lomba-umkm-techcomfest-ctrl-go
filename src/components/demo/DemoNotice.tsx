import { useState, type ReactNode } from 'react'
import { clearPhotos } from '../../demo/photos'
import { resetDemo } from '../../demo/store'

// Says plainly what demo mode is: the data lives in this browser only
export function DemoNotice({
  children,
  withReset,
}: {
  children?: ReactNode
  withReset?: boolean
}) {
  const [resetting, setResetting] = useState(false)

  async function reset() {
    if (
      !window.confirm(
        'Hapus semua akun, pengajuan, toko, dan produk demo di browser ini, lalu mulai dari awal?',
      )
    )
      return
    setResetting(true)
    await clearPhotos()
    resetDemo()
    window.location.assign('/masuk')
  }

  return (
    <aside className="demo-notice" aria-label="Tentang mode demo">
      <span className="demo-notice__badge">Mode demo</span>
      <p>
        {children ??
          'Data tersimpan di browser ini saja (belum ada server). Membersihkan data browser atau membuka di perangkat lain akan memulai dari awal.'}
      </p>
      {withReset && (
        <button
          className="demo-notice__reset"
          disabled={resetting}
          onClick={() => void reset()}
          type="button"
        >
          {resetting ? 'Menghapus…' : 'Reset data demo'}
        </button>
      )}
    </aside>
  )
}

// A short reason or note, asked for in place before an action goes through
export function ReasonAction({
  label,
  confirmLabel,
  placeholder,
  required = true,
  variant = 'danger',
  onConfirm,
}: {
  label: string
  confirmLabel: string
  placeholder: string
  required?: boolean
  variant?: 'danger' | 'plain'
  onConfirm: (reason: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')

  if (!open) {
    return (
      <button
        className={`dash-action dash-action--${variant}`}
        onClick={() => setOpen(true)}
        type="button"
      >
        {label}
      </button>
    )
  }

  return (
    <form
      className="reason-action"
      onSubmit={(event) => {
        event.preventDefault()
        onConfirm(reason.trim())
        setOpen(false)
        setReason('')
      }}
    >
      <textarea
        aria-label={placeholder}
        autoFocus
        className="field__input"
        minLength={required ? 5 : undefined}
        onChange={(event) => setReason(event.target.value)}
        placeholder={placeholder}
        required={required}
        rows={2}
        value={reason}
      />
      <div className="reason-action__buttons">
        <button className={`dash-action dash-action--${variant}`} type="submit">
          {confirmLabel}
        </button>
        <button
          className="dash-action"
          onClick={() => setOpen(false)}
          type="button"
        >
          Batal
        </button>
      </div>
    </form>
  )
}
