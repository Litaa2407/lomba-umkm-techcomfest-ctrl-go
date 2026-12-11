import { useCallback, useMemo, useState, type ReactNode } from 'react'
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
}

export function MascotGuideProvider({
  children,
  enabled,
  initialMessage = mascotMessages.welcome,
}: MascotGuideProviderProps) {
  const [message, setMessage] = useState(initialMessage)
  const [isOpen, setIsOpen] = useState(true)

  const showMessage = useCallback((nextMessage: string) => {
    setMessage(nextMessage)
    setIsOpen(true)
  }, [])

  const closeMessage = useCallback(() => {
    setIsOpen(false)
  }, [])

  const state = useMemo(
    () => ({ message, isOpen, showMessage, closeMessage }),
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
