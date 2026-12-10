import type { HTMLAttributes, ReactNode } from 'react'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode
  variant?: 'primary' | 'accent' | 'neutral'
}

export function Badge({
  children,
  variant = 'primary',
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={['badge', `badge--${variant}`, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  )
}
