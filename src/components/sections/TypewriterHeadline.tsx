import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { RotatingWord } from './RotatingWord'

const headline = 'Setiap karya punya cerita.'
const prefix = 'Setiap karya punya '
const lastWord = 'cerita.'
const longestWord = 'asal-usul.'
const heroEase = [0.2, 0.8, 0.2, 1] as const

type TypewriterHeadlineProps = {
  onFinished: () => void
}

export function TypewriterHeadline({
  onFinished,
}: TypewriterHeadlineProps) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [visibleCount, setVisibleCount] = useState(0)
  const effectiveVisibleCount = prefersReducedMotion
    ? headline.length
    : visibleCount
  const finished = effectiveVisibleCount === headline.length

  useEffect(() => {
    if (prefersReducedMotion) {
      const timeoutId = window.setTimeout(() => {
        setVisibleCount(headline.length)
        onFinished()
      }, 0)
      return () => window.clearTimeout(timeoutId)
    }

    let currentCount = 0
    let timeoutId = 0

    const revealNextCharacter = () => {
      currentCount += 1
      setVisibleCount(currentCount)

      if (currentCount < headline.length) {
        timeoutId = window.setTimeout(revealNextCharacter, 34)
      } else {
        onFinished()
      }
    }

    timeoutId = window.setTimeout(revealNextCharacter, 250)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [onFinished, prefersReducedMotion])

  function renderCharacters(characters: string[], offset: number) {
    return characters.map((character, index) => {
      const characterPosition = offset + index + 1
      const isVisible = characterPosition <= effectiveVisibleCount
      const showCaret =
        characterPosition === effectiveVisibleCount && !finished

      return (
        <span
          className="home-hero__typewriter-character"
          key={`${offset}-${index}`}
        >
          <motion.span
            animate={
              isVisible
                ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                : { opacity: 0, y: 4, filter: 'blur(3px)' }
            }
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 4, filter: 'blur(3px)' }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.16,
              ease: heroEase,
            }}
          >
            {character === ' ' ? '\u00A0' : character}
          </motion.span>
          {showCaret && (
            <span
              aria-hidden="true"
              className="home-hero__cursor home-hero__typewriter-caret"
            />
          )}
        </span>
      )
    })
  }

  return (
    <span className="home-hero__headline-visual" aria-hidden="true">
      {renderCharacters([...prefix], 0)}
      <span className="home-hero__typewriter-word">
        <span className="home-hero__typewriter-word-reserve">
          {longestWord}
        </span>
        <span className="home-hero__typewriter-word-content">
          {finished ? (
            <RotatingWord active />
          ) : (
            renderCharacters([...lastWord], prefix.length)
          )}
        </span>
      </span>
    </span>
  )
}
