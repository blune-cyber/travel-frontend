import type { ReactNode } from 'react';
import { Icon } from './Icon';
import s from './Heading.module.css';
export function Kicker({ children }: { children: ReactNode }) {
  return <div className={s.kicker}>{children}</div>;
}
export function Heading({
  title,
  accent,
  kicker,
  action,
  section = false,
}: {
  title: string;
  accent?: string;
  kicker?: string;
  action?: ReactNode;
  section?: boolean;
}) {
  const Tag = section ? 'h2' : 'h1';
  return (
    <div className={s.heading}>
      <div>
        {kicker && (
          <Kicker>
            <Icon name="star" />
            {kicker}
          </Kicker>
        )}
        <Tag>
          {title}
          {accent && (
            <>
              {' '}
              <em>{accent}</em>
            </>
          )}
        </Tag>
      </div>
      {action}
    </div>
  );
}
