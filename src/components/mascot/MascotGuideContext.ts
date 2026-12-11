import { createContext, useContext } from 'react'

export const mascotMessages = {
  welcome:
    "Hey there! Welcome to SuroCraft! 👋\nLet's discover the amazing handmade creations of Surabaya!",
  explore: "Let's explore local creations!",
  categories: 'Look at these amazing handmade crafts!',
  makers: "Let's meet the local makers!",
} as const

type MascotGuideState = {
  message: string
  isOpen: boolean
  showMessage: (message: string) => void
  closeMessage: () => void
}

export const MascotGuideActionsContext = createContext<
  ((message: string) => void) | null
>(null)

export const MascotGuideStateContext =
  createContext<MascotGuideState | null>(null)

export function useMascotGuideActions() {
  const showMessage = useContext(MascotGuideActionsContext)

  if (!showMessage) {
    throw new Error('useMascotGuideActions must be used within MascotGuideProvider')
  }

  return showMessage
}

export function useMascotGuideState() {
  const state = useContext(MascotGuideStateContext)

  if (!state) {
    throw new Error('useMascotGuideState must be used within MascotGuideProvider')
  }

  return state
}
