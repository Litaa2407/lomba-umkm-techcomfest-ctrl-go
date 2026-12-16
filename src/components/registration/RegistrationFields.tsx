import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react'
import type { HoursGroup } from '../../demo/types'

/* Price ---------------------------------------------------------------- */

const groupThousands = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

// Digits only, shown with thousands dots as they are typed (150000 →
// 150.000). The caret stays after the same digit while the dots move.
export function PriceInput({
  id,
  name,
  defaultValue,
}: {
  id: string
  name: string
  defaultValue?: number
}) {
  const [value, setValue] = useState(
    defaultValue ? groupThousands(String(defaultValue)) : '',
  )
  const inputRef = useRef<HTMLInputElement>(null)
  const caretDigits = useRef<number | null>(null)

  useLayoutEffect(() => {
    const input = inputRef.current
    const wanted = caretDigits.current
    if (!input || wanted === null || document.activeElement !== input) return
    let position = 0
    let seen = 0
    while (position < value.length && seen < wanted) {
      if (/\d/.test(value[position])) seen += 1
      position += 1
    }
    input.setSelectionRange(position, position)
    caretDigits.current = null
  }, [value])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { value: raw, selectionStart } = event.target
    caretDigits.current = raw
      .slice(0, selectionStart ?? raw.length)
      .replace(/\D/g, '').length
    const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12)
    setValue(groupThousands(digits))
  }

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        Harga *
      </label>
      <div className="price-input">
        <span className="price-input__prefix" aria-hidden="true">
          Rp
        </span>
        <input
          autoComplete="off"
          className="field__input price-input__field"
          id={id}
          inputMode="numeric"
          name={name}
          onChange={handleChange}
          pattern="[0-9.]+"
          placeholder="150.000"
          ref={inputRef}
          required
          title="Isi harga dengan angka"
          value={value}
        />
      </div>
    </div>
  )
}

/* Opening hours -------------------------------------------------------- */

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const DAY_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

// Consecutive days read as a range: [Sen, Sel, Rab, Jum] → "Senin–Rabu, Jumat"
function dayRuns(days: boolean[], wanted: boolean) {
  const runs: string[] = []
  let start = -1
  for (let index = 0; index <= days.length; index += 1) {
    const inRun = index < days.length && days[index] === wanted
    if (inRun && start < 0) start = index
    if (!inRun && start >= 0) {
      const end = index - 1
      runs.push(
        end - start >= 2
          ? `${DAYS[start]}–${DAYS[end]}`
          : DAYS.slice(start, end + 1).join(', '),
      )
      start = -1
    }
  }
  return runs.join(', ')
}

const time = (value: string) => value.replace(':', '.')
const firstDay = (days: boolean[]) => days.indexOf(true)

// Written the way the catalog shows it ("Senin–Sabtu 09.00–18.00, Minggu
// 10.00–15.00."), so a registration reads like a listing already. Days in
// no group are closed.
function hoursSummary(groups: HoursGroup[]) {
  const parts = groups
    .filter((group) => group.days.some(Boolean))
    .sort((a, b) => firstDay(a.days) - firstDay(b.days))
    .map(
      (group) =>
        `${dayRuns(group.days, true)} ${time(group.open)}–${time(group.close)}`,
    )
  const closed = DAYS.map((_, day) => !groups.some((group) => group.days[day]))
  if (closed.some(Boolean)) parts.push(`${dayRuns(closed, true)} tutup`)
  return `${parts.join(', ')}.`
}

function groupError(group: HoursGroup) {
  if (!group.days.some(Boolean)) return 'Pilih hari untuk jadwal ini.'
  if (group.open && group.close && group.close <= group.open)
    return 'Jam tutup harus setelah jam buka.'
  return ''
}

const MAX_GROUPS = 3

// One schedule row: its days and its opening time. The time fields carry the
// row's problem as their validity, so the form will not send a bad schedule.
function HoursGroupRow({
  group,
  groups,
  index,
  onToggleDay,
  onChange,
  onRemove,
}: {
  group: HoursGroup
  groups: HoursGroup[]
  index: number
  onToggleDay: (day: number) => void
  onChange: (patch: Partial<HoursGroup>) => void
  onRemove?: () => void
}) {
  const openRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLInputElement>(null)
  const error = groupError(group)
  const noDay = !group.days.some(Boolean)

  useLayoutEffect(() => {
    openRef.current?.setCustomValidity(noDay ? error : '')
    closeRef.current?.setCustomValidity(!noDay && error ? error : '')
  }, [error, noDay])

  return (
    <div className="hours-picker__group">
      <div className="hours-picker__group-head">
        <span>{index === 0 ? 'Jadwal utama' : `Jam berbeda ${index}`}</span>
        {onRemove && (
          <button
            aria-label={`Hapus jadwal jam berbeda ${index}`}
            className="hours-picker__remove"
            onClick={onRemove}
            type="button"
          >
            ✕
          </button>
        )}
      </div>

      <div
        className="hours-picker__days"
        role="group"
        aria-label={`Hari untuk ${index === 0 ? 'jadwal utama' : `jam berbeda ${index}`}`}
      >
        {DAYS.map((day, dayIndex) => {
          const elsewhere = groups.some(
            (other) => other.id !== group.id && other.days[dayIndex],
          )
          return (
            <button
              aria-label={day}
              aria-pressed={group.days[dayIndex]}
              className="hours-picker__day"
              data-elsewhere={(elsewhere && !group.days[dayIndex]) || undefined}
              key={day}
              onClick={() => onToggleDay(dayIndex)}
              title={
                elsewhere && !group.days[dayIndex]
                  ? `${day} ada di jadwal lain; tekan untuk memindahkannya ke sini`
                  : undefined
              }
              type="button"
            >
              {DAY_SHORT[dayIndex]}
            </button>
          )
        })}
      </div>

      <div className="hours-picker__times">
        <label className="hours-picker__time">
          <span>Buka</span>
          <input
            className="field__input"
            onChange={(event) => onChange({ open: event.target.value })}
            ref={openRef}
            required
            type="time"
            value={group.open}
          />
        </label>
        <span className="hours-picker__dash" aria-hidden="true">
          –
        </span>
        <label className="hours-picker__time">
          <span>Tutup</span>
          <input
            className="field__input"
            onChange={(event) => onChange({ close: event.target.value })}
            ref={closeRef}
            required
            type="time"
            value={group.close}
          />
        </label>
      </div>

      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

// A weekly schedule, not a calendar. Most shops keep one opening time, so it
// starts as one row; days with other hours get a row of their own. A day
// belongs to one row at most: picking it in a row takes it out of the others.
export function OperatingHoursPicker({
  initialGroups,
}: {
  initialGroups?: HoursGroup[]
}) {
  const [groups, setGroups] = useState<HoursGroup[]>(
    initialGroups?.length
      ? initialGroups
      : [
          {
            id: 0,
            days: [true, true, true, true, true, true, false],
            open: '09:00',
            close: '17:00',
          },
        ],
  )
  const nextId = useRef(Math.max(...groups.map((group) => group.id)) + 1)
  const [touched, setTouched] = useState(false)

  const valid = groups.every((group) => !groupError(group) && group.open && group.close)
  const summary = hoursSummary(groups)

  function update(id: number, change: (group: HoursGroup) => HoursGroup) {
    setTouched(true)
    setGroups((current) =>
      current.map((group) => (group.id === id ? change(group) : group)),
    )
  }

  function toggleDay(id: number, day: number) {
    setTouched(true)
    setGroups((current) => {
      const turningOn = !current.find((group) => group.id === id)?.days[day]
      return current.map((group) => ({
        ...group,
        days: group.days.map((on, i) =>
          i !== day ? on : group.id === id ? turningOn : turningOn ? false : on,
        ),
      }))
    })
  }

  function addGroup() {
    setTouched(true)
    setGroups((current) => {
      if (current.length >= MAX_GROUPS) return current
      const last = current[current.length - 1]
      return [
        ...current,
        {
          id: nextId.current++,
          days: DAYS.map(() => false),
          open: last.open,
          close: last.close,
        },
      ]
    })
  }

  return (
    <fieldset
      className="hours-picker"
      data-valid={(touched && valid) || undefined}
      aria-describedby="hours-preview"
    >
      <legend className="field__label">Jadwal buka *</legend>

      {groups.map((group, index) => (
        <HoursGroupRow
          group={group}
          groups={groups}
          index={index}
          key={group.id}
          onChange={(patch) => update(group.id, (g) => ({ ...g, ...patch }))}
          onRemove={
            index === 0
              ? undefined
              : () => {
                  setTouched(true)
                  setGroups((current) =>
                    current.filter((g) => g.id !== group.id),
                  )
                }
          }
          onToggleDay={(day) => toggleDay(group.id, day)}
        />
      ))}

      {groups.length < MAX_GROUPS && (
        <button className="hours-picker__add" onClick={addGroup} type="button">
          + Tambah jam berbeda
        </button>
      )}

      <p className="registration-form__hint" id="hours-preview">
        Tampil di katalog: <strong>{valid ? summary : '—'}</strong>
      </p>
      <input name="operatingHours" type="hidden" value={valid ? summary : ''} />
      <input name="hoursJson" type="hidden" value={JSON.stringify(groups)} />
    </fieldset>
  )
}

/* Story ---------------------------------------------------------------- */

const STORY_MIN = 20
const STORY_MAX = 500

export function StoryField({ defaultValue = '' }: { defaultValue?: string }) {
  const [length, setLength] = useState(defaultValue.length)
  const state =
    length === 0
      ? 'empty'
      : length < STORY_MIN
        ? 'short'
        : length >= STORY_MAX - 20
          ? 'full'
          : 'ok'

  return (
    <div className="field registration-form__story-field">
      <label className="field__label" htmlFor="business-story">
        Cerita singkat tentang usahamu *
      </label>
      <textarea
        aria-describedby="business-story-hint business-story-count"
        className="field__input registration-form__textarea"
        defaultValue={defaultValue}
        id="business-story"
        maxLength={STORY_MAX}
        minLength={STORY_MIN}
        name="story"
        onChange={(event) => setLength(event.target.value.length)}
        placeholder="Ceritakan jenis kerajinan, bahan, dan proses pembuatannya."
        required
        rows={4}
      />
      <div className="story-meter">
        <span className="registration-form__hint" id="business-story-hint">
          {state === 'short'
            ? `Kurang ${STORY_MIN - length} karakter lagi.`
            : `Minimal ${STORY_MIN} karakter.`}
        </span>
        <span
          aria-live="polite"
          className="story-meter__count"
          data-state={state}
          id="business-story-count"
        >
          {length}/{STORY_MAX}
        </span>
      </div>
    </div>
  )
}
