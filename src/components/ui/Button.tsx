import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { VariantProps } from 'class-variance-authority'
import { Loader } from '@/components/Loader'
import { cn } from '@/lib/cn'
import { buttonVariants } from './variants'

type CommonProps = VariantProps<typeof buttonVariants> & {
  iconStart?: ReactNode
  children: ReactNode
}

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Лоадер замість іконки, кнопка недоступна (aria-busy). */
    isLoading?: boolean
  }

export function Button({
  variant,
  fullWidth,
  iconStart,
  children,
  type = 'button',
  isLoading = false,
  disabled,
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(buttonVariants({ variant, fullWidth }), className)}
      {...rest}
    >
      {isLoading ? <Loader size="sm" /> : iconStart}
      {children}
    </button>
  )
}

type ButtonLinkProps = CommonProps & LinkProps

/** Посилання, що виглядає як кнопка: «Перейти до вакансій». */
export function ButtonLink({
  variant,
  fullWidth,
  iconStart,
  children,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={cn(buttonVariants({ variant, fullWidth }), className)} {...rest}>
      {iconStart}
      {children}
    </Link>
  )
}
