import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  scale?: number
  'data-mascot-message'?: string
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
  scale = 1,
  'data-mascot-message': mascotMessage,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.div
      className={className}
      data-mascot-message={mascotMessage}
      initial={
        prefersReducedMotion ? false : { opacity: 0, y, scale }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{
        once: true,
        amount: 0.15,
        margin: '0px 0px -8% 0px',
      }}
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
