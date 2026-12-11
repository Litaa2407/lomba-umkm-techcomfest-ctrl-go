import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

const words = ['cerita.', 'tangan.', 'asal-usul.']
const longestWord = words.reduce(
  (longest, word) => (word.length > longest.length ? word : longest),
  '',
)

function useRotatingWord(active: boolean) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [word, setWord] = useState(words[0])

  useEffect(() => {
    if (!active || prefersReducedMotion) return

    let wordIndex = 0
    let characterIndex = words[wordIndex].length
    let deleting = false
    let timeoutId = 0

    const tick = () => {
      const currentWord = words[wordIndex]

      if (!deleting) {
        if (characterIndex < currentWord.length) {
          characterIndex += 1
          setWord(currentWord.slice(0, characterIndex))
          timeoutId = window.setTimeout(tick, 95)
          return
        }

        timeoutId = window.setTimeout(() => {
          deleting = true
          tick()
        }, 1200)
        return
      }

      if (characterIndex > 0) {
        characterIndex -= 1
        setWord(currentWord.slice(0, characterIndex))
        timeoutId = window.setTimeout(tick, 55)
        return
      }

      wordIndex = (wordIndex + 1) % words.length
      deleting = false
      timeoutId = window.setTimeout(tick, 180)
    }

    timeoutId = window.setTimeout(() => {
      deleting = true
      tick()
    }, 2000)
    return () => window.clearTimeout(timeoutId)
  }, [active, prefersReducedMotion])

  return word
}

type RotatingWordProps = {
  active: boolean
}

export function RotatingWord({ active }: RotatingWordProps) {
  const word = useRotatingWord(active)

  return (
    <span className="home-hero__rotating-word" aria-hidden="true">
      <span className="home-hero__rotating-reserve">{longestWord}</span>
      <span className="home-hero__rotating-current">
        {word}
        <span className="home-hero__cursor" />
      </span>
    </span>
  )
}
