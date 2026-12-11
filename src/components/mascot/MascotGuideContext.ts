import { createContext, useContext } from 'react'

export const mascotMessages = {
  welcome:
    'Hai! Selamat datang di SuroCraft!\nYuk, temukan karya handmade Surabaya.',
  problem:
    'Banyak karya lokal punya cerita yang perlu dikenal lebih jauh.',
  explore: 'Ayo jelajahi karya lokal!',
  categories: 'Lihat pilihan kerajinan yang unik!',
  makers: 'Kenali para pengrajin di balik karya!',
  story: 'Setiap karya punya proses dan orang di baliknya.',
  impact: 'Dukunganmu membantu usaha kreatif lokal tumbuh.',
  closing: 'Temukan karya favoritmu dan dukung pengrajinnya!',
  artisanList:
    'Pilih pengrajin untuk melihat alamat, jam operasional, dan karyanya.',
  artisanDetail:
    'Kenali pengrajin ini sebelum memilih karya yang tersedia.',
  artisanProducts:
    'Pilih karya yang kamu suka untuk melihat detailnya.',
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
