import clsx from 'clsx'
import { Button as OrbitButton, type ButtonProps as OrbitButtonProps } from '@kiridey/orbit-ui'
import { forwardRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface Common {
  variant?: ButtonVariant
  size?: ButtonSize
  block?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  children?: ReactNode
  className?: string
}

const orbitVariant = (variant: ButtonVariant) => variant === 'outline' ? 'tonal' : variant

type ButtonProps = Common & Omit<OrbitButtonProps, 'variant'>

export function Button({
  variant = 'primary',
  block,
  icon,
  iconRight,
  className,
  ...props
}: ButtonProps) {
  return (
    <OrbitButton
      variant={orbitVariant(variant)}
      leading={icon}
      trailing={iconRight}
      className={clsx(block && 'w-full', className)}
      {...props}
    />
  )
}

type ButtonLinkProps = Common & { to: string; state?: unknown; title?: string }

export function ButtonLink({
  to,
  state,
  variant = 'primary',
  size = 'md',
  block,
  icon,
  iconRight,
  className,
  children,
  title,
}: ButtonLinkProps) {
  // Orbit's button renders a native button. Apply its variant to the router link.
  return (
    <Link
      to={to}
      state={state}
      title={title}
      className={clsx('orbit-button', block && 'w-full', className)}
      data-variant={orbitVariant(variant)}
      data-size={size}
    >
      {icon && <span className="orbit-button__icon" aria-hidden="true">{icon}</span>}
      {children}
      {iconRight && <span className="orbit-button__icon" aria-hidden="true">{iconRight}</span>}
    </Link>
  )
}

interface IconButtonProps extends Omit<OrbitButtonProps, 'variant'> {
  label: string
  active?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({
  label,
  active,
  children,
  ...props
}, ref) {
  return (
    <OrbitButton
      ref={ref}
      aria-label={label}
      title={label}
      variant={active ? 'tonal' : 'ghost'}
      iconOnly
      trailing={children}
      {...props}
    />
  )
})
