import type { ComponentPropsWithoutRef } from 'react';
import { Link } from 'react-router-dom';
import s from './Button.module.css';
type Variant = 'outline' | 'primary' | 'text' | 'heart';
function style(variant: Variant, className?: string) {
  return [
    variant === 'primary' || variant === 'outline' ? s.btn : '',
    variant === 'outline' ? '' : s[variant],
    className,
  ].join(' ');
}
export function Button({
  variant = 'outline',
  className,
  type = 'button',
  ...props
}: ComponentPropsWithoutRef<'button'> & { variant?: Variant }) {
  return <button type={type} className={style(variant, className)} {...props} />;
}
export function ActionLink({
  variant = 'outline',
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & { variant?: Exclude<Variant, 'heart'> }) {
  return <Link className={style(variant, className)} {...props} />;
}
