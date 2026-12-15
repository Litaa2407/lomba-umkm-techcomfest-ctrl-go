import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

type MascotSpeechBubbleProps = {
  isOpen: boolean
  message: string
  onClose: () => void
}

export function MascotSpeechBubble({
  isOpen,
  message,
  onClose,
}: MascotSpeechBubbleProps) {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    // One bubble at a time: the old one leaves before the next appears
    <AnimatePresence initial={false} mode="wait">
      {isOpen && (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="surocraft-mascot__speech"
          exit={
            prefersReducedMotion ? undefined : { opacity: 0, y: 6 }
          }
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 8 }
          }
          key={message}
          role="status"
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
        >
          <p>{message}</p>
          <button
            aria-label="Tutup pesan maskot"
            className="surocraft-mascot__close"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
