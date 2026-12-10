import type { HTMLAttributes, ReactNode } from 'react'

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  size?: 'default' | 'narrow'
}

export function Container({
  children,
  size = 'default',
  className = '',
  ...props
}: ContainerProps) {
  return (
    <div
      className={['container', `container--${size}`, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
