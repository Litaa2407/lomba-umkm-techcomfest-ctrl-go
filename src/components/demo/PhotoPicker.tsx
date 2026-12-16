import { useLayoutEffect, useRef, useState } from 'react'
import { photoUrl, savePhoto } from '../../demo/photos'

type PhotoPickerProps = {
  id: string
  label: string
  hint?: string
  value: string[]
  onChange: (photos: string[]) => void
  max?: number
  required?: boolean
  // a logo: one round picture
  round?: boolean
}

// Photos are shrunk and stored as soon as they are picked, so the form only
// keeps their references. The file input carries "required", so a form
// checked with reportValidity() stops here until a photo is in.
export function PhotoPicker({
  id,
  label,
  hint,
  value,
  onChange,
  max = 1,
  required,
  round,
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const missing = required && value.length === 0

  useLayoutEffect(() => {
    inputRef.current?.setCustomValidity(
      missing ? `Tambahkan ${max > 1 ? 'minimal 1 foto' : 'foto'} dulu.` : '',
    )
  }, [missing, max])

  async function addFiles(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    setError('')
    const added: string[] = []
    try {
      for (const file of Array.from(files).slice(0, max - value.length)) {
        added.push(await savePhoto(file))
      }
    } catch (problem) {
      setError(
        problem instanceof Error
          ? problem.message
          : 'Foto gagal disimpan. Coba foto lain.',
      )
    }
    setBusy(false)
    if (added.length) onChange([...value, ...added])
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div
      className={`photo-picker${round ? ' photo-picker--round' : ''}`}
      data-valid={(required && value.length > 0) || undefined}
    >
      <span className="field__label" id={`${id}-label`}>
        {label}
      </span>
      <div className="photo-picker__grid">
        {value.map((photo, index) => (
          <figure className="photo-picker__item" key={photo}>
            <img alt={`${label} ${index + 1}`} src={photoUrl(photo)} />
            <button
              aria-label={`Hapus foto ${index + 1}`}
              className="photo-picker__remove"
              onClick={() => onChange(value.filter((entry) => entry !== photo))}
              type="button"
            >
              ✕
            </button>
          </figure>
        ))}
        {value.length < max && (
          <label className="photo-picker__add" data-busy={busy || undefined}>
            <span aria-hidden="true">{busy ? '…' : '+'}</span>
            <span>{busy ? 'Memproses' : 'Tambah foto'}</span>
            <input
              accept="image/*"
              aria-describedby={hint ? `${id}-hint` : undefined}
              aria-labelledby={`${id}-label`}
              className="photo-picker__input"
              disabled={busy}
              id={id}
              multiple={max - value.length > 1}
              onChange={(event) => void addFiles(event.target.files)}
              ref={inputRef}
              type="file"
            />
          </label>
        )}
      </div>
      {(hint || max > 1) && (
        <span className="registration-form__hint" id={`${id}-hint`}>
          {hint}
          {max > 1 ? ` ${value.length}/${max} foto.` : ''}
        </span>
      )}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
