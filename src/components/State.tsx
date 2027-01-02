import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Button } from './Button';
import l from '@/styles/layout.module.css';
import s from './State.module.css';
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <section className={[l.panel, s.empty].join(' ')}>
      <Icon name="compass" />
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </section>
  );
}
export function Loading() {
  return (
    <p role="status" className={l.pad}>
      Loading your travel ideas…
    </p>
  );
}
export function ErrorMessage({ children, retry }: { children: ReactNode; retry?: () => void }) {
  return (
    <div className={s.error} role="alert">
      {children}
      {retry && (
        <Button variant="text" onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}
