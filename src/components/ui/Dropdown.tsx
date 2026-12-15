import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export type DropdownOption = {
  value: string
  label: string
  hint?: string
}

type DropdownProps = {
  label: string
  value: string
  options: DropdownOption[]
  onChange: (value: string) => void
  align?: 'start' | 'end'
  placeholder?: string
}

export function Dropdown({
  label,
  value,
  options,
  onChange,
  align = 'start',
  placeholder = 'Pilih',
}: DropdownProps) {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const selectedIndex = options.findIndex((option) => option.value === value)
  const [activeIndex, setActiveIndex] = useState(Math.max(selectedIndex, 0))
  const selected = options[selectedIndex]

  useEffect(() => {
    if (!open) return

    function handleOtherOpen(event: Event) {
      if ((event as CustomEvent<string>).detail !== id) setOpen(false)
    }

    window.addEventListener('dropdown:open', handleOtherOpen)
    return () => window.removeEventListener('dropdown:open', handleOtherOpen)
  }, [open, id])

  useEffect(() => {
    if (!open) return

    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointer)
    listRef.current?.focus({ preventScroll: true })
    return () => document.removeEventListener('pointerdown', handlePointer)
  }, [open])

  useEffect(() => {
    if (!open) return
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  function openList() {
    window.dispatchEvent(new CustomEvent('dropdown:open', { detail: id }))
    setActiveIndex(Math.max(selectedIndex, 0))
    setOpen(true)
  }

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true })
  }

  function choose(index: number) {
    const option = options[index]
    if (option) onChange(option.value)
    close()
  }

  function handleButtonKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    }
  }

  function handleListKey(event: KeyboardEvent<HTMLUListElement>) {
    const last = options.length - 1
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActiveIndex((index) => Math.min(index + 1, last)),
      ArrowUp: () => setActiveIndex((index) => Math.max(index - 1, 0)),
      Home: () => setActiveIndex(0),
      End: () => setActiveIndex(last),
      Enter: () => choose(activeIndex),
      ' ': () => choose(activeIndex),
      Escape: () => close(),
      Tab: () => close(false),
    }
    const move = moves[event.key]
    if (!move) return
    if (event.key !== 'Tab') event.preventDefault()
    move()
  }

  return (
    <div className="dropdown" ref={rootRef} data-open={open || undefined}>
      <button
        ref={buttonRef}
        type="button"
        className="dropdown__button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={handleButtonKey}
      >
        <span className="dropdown__label" id={`${id}-label`}>
          {label}
        </span>
        <span className="dropdown__value" id={`${id}-value`}>
          {selected?.label ?? placeholder}
        </span>
        <svg
          className="dropdown__chevron"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={`${id}-list`}
            className="dropdown__list"
            data-align={align}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={`${id}-label`}
            aria-activedescendant={`${id}-option-${activeIndex}`}
            onKeyDown={handleListKey}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }
            }
            transition={{ type: 'spring', stiffness: 520, damping: 34 }}
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                data-index={index}
                role="option"
                aria-selected={option.value === value}
                className="dropdown__option"
                data-active={index === activeIndex || undefined}
                onPointerEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
              >
                <span className="dropdown__option-text">{option.label}</span>
                {option.hint && (
                  <span className="dropdown__hint">{option.hint}</span>
                )}
                <svg
                  className="dropdown__check"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path d="m3.5 8.5 3 3 6-7" />
                </svg>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
