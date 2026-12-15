import { motion, useReducedMotion } from 'motion/react'
import { Fragment, useEffect, useState } from 'react'
import { RotatingWord } from './RotatingWord'

const headline = 'Setiap karya punya cerita.'
const prefix = 'Setiap karya punya '
const lastWord = 'cerita.'
const longestWord = 'asal-usul.'
const heroEase = [0.2, 0.8, 0.2, 1] as const

// Where each word of the prefix starts, counting the spaces between them
const prefixWords = prefix
  .trimEnd()
  .split(' ')
  .reduce<{ word: string; offset: number }[]>((words, word) => {
    const previous = words[words.length - 1]
    const offset = previous ? previous.offset + previous.word.length + 1 : 0
    return [...words, { word, offset }]
  }, [])

type TypewriterHeadlineProps = {
  // False while something (the loading intro) still covers the headline
  start?: boolean
  onFinished: () => void
}

export function TypewriterHeadline({
  start = true,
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

    if (!start) return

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
  }, [onFinished, prefersReducedMotion, start])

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
      {/* Each word in its own unbreakable group, with real spaces between,
          so a narrow column wraps between words and never inside one */}
      {prefixWords.map(({ word, offset }) => (
        <Fragment key={offset}>
          <span className="home-hero__typewriter-group">
            {renderCharacters([...word], offset)}
          </span>{' '}
        </Fragment>
      ))}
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
