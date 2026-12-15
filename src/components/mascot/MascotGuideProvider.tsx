import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import {
  MascotGuideActionsContext,
  MascotGuideStateContext,
  isMascotTopic,
  mascotTopics,
  type MascotTopic,
} from './MascotGuideContext'
import { SuroCraftMascot } from './SuroCraftMascot'

type MascotGuideProviderProps = {
  children: ReactNode
  enabled: boolean
  initialTopic?: MascotTopic
  initialOpen?: boolean
}

// Pause between two lines, so the mascot chats rather than chatters
const GAP = 3200

// Long lines stay up a little longer
const readingTime = (text: string) =>
  Math.min(8000, Math.max(4500, 2600 + text.length * 45))

export function MascotGuideProvider({
  children,
  enabled,
  initialTopic = 'welcome',
  initialOpen = false,
}: MascotGuideProviderProps) {
  const location = useLocation()
  const [message, setMessage] = useState<string>(mascotTopics[initialTopic][0])
  const [isOpen, setIsOpen] = useState(initialOpen)
  // Bumped whenever the section on screen changes, to restart the chat
  const [topic, setTopic] = useState<MascotTopic>(initialTopic)
  const topicRef = useRef<MascotTopic>(initialTopic)
  // How many lines of each topic were said already
  const said = useRef(
    new Map<MascotTopic, number>(initialOpen ? [[initialTopic, 1]] : []),
  )
  // Topics the visitor closed the bubble on: no more lines from those
  const muted = useRef(new Set<MascotTopic>())

  const sayNext = useCallback((target: MascotTopic, loop = false) => {
    const lines = mascotTopics[target]
    let index = said.current.get(target) ?? 0
    if (index >= lines.length) {
      if (!loop) return
      index = 0
    }
    said.current.set(target, index + 1)
    setMessage(lines[index])
    setIsOpen(true)
  }, [])

  const enterTopic = useCallback(
    (next: MascotTopic) => {
      if (next === topicRef.current) return
      topicRef.current = next
      setTopic(next)
      if (!muted.current.has(next)) sayNext(next)
    },
    [sayNext],
  )

  const say = useCallback((text: string) => {
    setMessage(text)
    setIsOpen(true)
  }, [])

  const closeMessage = useCallback(() => {
    muted.current.add(topicRef.current)
    setIsOpen(false)
  }, [])

  const chat = useCallback(() => {
    muted.current.delete(topicRef.current)
    sayNext(topicRef.current, true)
  }, [sayNext])

  // A bubble is a short remark, not a fixture over the content
  // (counted from when the mascot is actually on screen)
  useEffect(() => {
    if (!enabled || !isOpen) return
    const timeoutId = window.setTimeout(
      () => setIsOpen(false),
      readingTime(message),
    )
    return () => window.clearTimeout(timeoutId)
  }, [enabled, isOpen, message])

  // Then, after a breath, the next thing to say about the same section
  useEffect(() => {
    if (!enabled || isOpen) return
    const timeoutId = window.setTimeout(() => {
      if (!muted.current.has(topicRef.current)) sayNext(topicRef.current)
    }, GAP)
    return () => window.clearTimeout(timeoutId)
  }, [enabled, isOpen, topic, sayNext])

  useEffect(() => {
    if (!enabled) return

    let observer: IntersectionObserver | null = null
    let frameId = 0
    const inView = new Set<Element>()

    // Of the marked sections on screen, the one nearest the middle of the
    // view is what the visitor is looking at
    const pick = () => {
      frameId = 0
      const focus = window.innerHeight * 0.45
      let best: Element | null = null
      let bestDistance = Infinity
      inView.forEach((target) => {
        const rect = target.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - focus)
        // A section that spans the middle counts as right there
        const spans = rect.top <= focus && rect.bottom >= focus
        const score = spans ? 0 : distance
        if (score < bestDistance) {
          bestDistance = score
          best = target
        }
      })
      if (!best) return
      const next = (best as Element).getAttribute('data-mascot-topic')
      if (isMascotTopic(next)) enterTopic(next)
    }
    const schedule = () => {
      if (!frameId) frameId = requestAnimationFrame(pick)
    }

    const timeoutId = window.setTimeout(() => {
      const targets = document.querySelectorAll('[data-mascot-topic]')
      if (targets.length === 0) return
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) inView.add(entry.target)
            else inView.delete(entry.target)
          })
          schedule()
        },
        { threshold: 0.15 },
      )
      targets.forEach((target) => observer?.observe(target))
      window.addEventListener('scroll', schedule, { passive: true })
    }, 350)

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', schedule)
      observer?.disconnect()
    }
  }, [enabled, location.pathname, enterTopic])

  const state = useMemo(
    () => ({ message, isOpen, closeMessage, chat }),
    [message, isOpen, closeMessage, chat],
  )

  return (
    <MascotGuideActionsContext.Provider value={say}>
      <MascotGuideStateContext.Provider value={state}>
        {children}
        {enabled && <SuroCraftMascot />}
      </MascotGuideStateContext.Provider>
    </MascotGuideActionsContext.Provider>
  )
}
