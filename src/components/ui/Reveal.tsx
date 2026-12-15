import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import type { MascotTopic } from '../mascot/MascotGuideContext'
import { useIntroDone } from '../layout/introState'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  scale?: number
  'data-mascot-topic'?: MascotTopic
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
  scale = 1,
  'data-mascot-topic': mascotTopic,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const introDone = useIntroDone()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, {
    once: true,
    amount: 0.15,
    margin: '0px 0px -8% 0px',
  })
  // Not while the loading intro still covers the page
  const shown = inView && introDone

  return (
    <motion.div
      ref={ref}
      className={className}
      data-mascot-topic={mascotTopic}
      initial={
        prefersReducedMotion ? false : { opacity: 0, y, scale }
      }
      animate={shown ? { opacity: 1, y: 0, scale: 1 } : undefined}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.8,
        delay: prefersReducedMotion ? 0 : delay,
        ease: [0.2, 0.8, 0.2, 1],
      }}
    >
      {children}
    </motion.div>
  )
}
