import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import {
  MascotGuideActionsContext,
  MascotGuideStateContext,
  mascotMessages,
} from './MascotGuideContext'
import { SuroCraftMascot } from './SuroCraftMascot'

type MascotGuideProviderProps = {
  children: ReactNode
  enabled: boolean
  initialMessage?: string
  initialOpen?: boolean
}

export function MascotGuideProvider({
  children,
  enabled,
  initialMessage = mascotMessages.welcome,
  initialOpen = false,
}: MascotGuideProviderProps) {
  const location = useLocation()
  const [message, setMessage] = useState(initialMessage)
  const [isOpen, setIsOpen] = useState(initialOpen)

  const showMessage = useCallback((nextMessage: string) => {
    setMessage(nextMessage)
    setIsOpen(true)
  }, [])

  const closeMessage = useCallback(() => {
    setIsOpen(false)
  }, [])

  useEffect(() => {
    if (!enabled) return

    let observer: IntersectionObserver | null = null
    const timeoutId = window.setTimeout(() => {
      const targets = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-mascot-message]',
        ),
      ]
      if (targets.length === 0) return

      const visible = new Map<Element, number>()
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            visible.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0)
          })

          const bestTarget = [...visible.entries()].reduce<
            [Element, number] | undefined
          >((best, current) =>
            !best || current[1] > best[1] ? current : best,
          undefined)

          if (bestTarget && bestTarget[1] > 0) {
            const nextMessage =
              bestTarget[0].getAttribute('data-mascot-message')
            if (nextMessage) showMessage(nextMessage)
          }
        },
        { threshold: [0.15, 0.35, 0.6] },
      )

      targets.forEach((target) => observer?.observe(target))
    }, 350)

    return () => {
      window.clearTimeout(timeoutId)
      observer?.disconnect()
    }
  }, [enabled, location.pathname, showMessage])

  const state = useMemo(
    () => ({
      message,
      isOpen,
      showMessage,
      closeMessage,
    }),
    [message, isOpen, showMessage, closeMessage],
  )

  return (
    <MascotGuideActionsContext.Provider value={showMessage}>
      <MascotGuideStateContext.Provider value={state}>
        {children}
        {enabled && <SuroCraftMascot />}
      </MascotGuideStateContext.Provider>
    </MascotGuideActionsContext.Provider>
  )
}
