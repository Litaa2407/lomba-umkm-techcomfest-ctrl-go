import type { MouseEventHandler, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'ghost' | 'glass'
type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children?: ReactNode
  to?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  onClick?: MouseEventHandler<HTMLElement>
  target?: string
  rel?: string
  'aria-label'?: string
  'aria-controls'?: string
  'aria-expanded'?: boolean
}

function getButtonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string,
) {
  return ['button', `button--${variant}`, `button--${size}`, className]
    .filter(Boolean)
    .join(' ')
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  to,
  href,
  type = 'button',
  disabled,
  onClick,
  target,
  rel,
  'aria-label': ariaLabel,
  'aria-controls': ariaControls,
  'aria-expanded': ariaExpanded,
}: ButtonProps) {
  const buttonClassName = getButtonClassName(variant, size, className)

  if (to) {
    return (
      <Link viewTransition
        to={to}
        className={buttonClassName}
        onClick={onClick}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        aria-controls={ariaControls}
        aria-expanded={ariaExpanded}
      >
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a
        href={href}
        className={buttonClassName}
        onClick={onClick}
        target={target}
        rel={rel}
        aria-label={ariaLabel}
        aria-controls={ariaControls}
        aria-expanded={ariaExpanded}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      className={buttonClassName}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-controls={ariaControls}
      aria-expanded={ariaExpanded}
    >
      {children}
    </button>
  )
}
