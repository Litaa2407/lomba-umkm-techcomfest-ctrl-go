type SectionHeadingProps = {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  level?: 1 | 2
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  level = 2,
}: SectionHeadingProps) {
  const HeadingTag = level === 1 ? 'h1' : 'h2'

  return (
    <div className={`section-heading section-heading--${align}`}>
      {eyebrow && <p className="section-heading__eyebrow">{eyebrow}</p>}
      <HeadingTag className="section-heading__title">{title}</HeadingTag>
      {description && (
        <p className="section-heading__description">{description}</p>
      )}
    </div>
  )
}
