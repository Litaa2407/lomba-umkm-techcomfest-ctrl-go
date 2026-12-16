import { Tone, type ToneColor } from './Tone'

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  // The part of the title shown in color (it must occur in the title)
  accent?: string
  accentColor?: ToneColor
  description?: string
  align?: 'left' | 'center'
  level?: 1 | 2
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  accentColor = 'coral',
  description,
  align = 'left',
  level = 2,
}: SectionHeadingProps) {
  const HeadingTag = level === 1 ? 'h1' : 'h2'
  const accentAt = accent ? title.indexOf(accent) : -1

  return (
    <div className={`section-heading section-heading--${align}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <HeadingTag className="section-heading__title">
        {accent && accentAt >= 0 ? (
          <>
            {title.slice(0, accentAt)}
            <Tone color={accentColor}>{accent}</Tone>
            {title.slice(accentAt + accent.length)}
          </>
        ) : (
          title
        )}
      </HeadingTag>
      {description && (
        <p className="section-heading__description">{description}</p>
      )}
    </div>
  )
}
