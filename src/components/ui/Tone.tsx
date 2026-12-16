import type { ReactNode } from 'react'

export type ToneColor = 'coral' | 'sea' | 'gold'

// A colored key phrase inside a heading (gradient text, see .tone in
// index.css): coral for the hands and the work, sea for diving and places,
// gold for the point a section makes
export function Tone({
  color = 'coral',
  children,
}: {
  color?: ToneColor
  children: ReactNode
}) {
  return <span className={`tone tone--${color}`}>{children}</span>
}
