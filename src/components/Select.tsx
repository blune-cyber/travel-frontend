import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useDismiss } from '@/hooks/useDismiss';
import { Icon, type IconName } from './Icon';
import s from './Select.module.css';
export interface Option {
  value: string;
  label: string;
  description?: string;
  icon?: IconName;
}
interface Props {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
  icon?: IconName;
}
export function Select({ label, value, options, onChange, icon }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const root = useDismiss(open, () => setOpen(false));
  const selected = options.find((o) => o.value === value) ?? options[0];
  function focus(index: number) {
    const choices = root.current?.querySelectorAll<HTMLButtonElement>('[role=option]');
    choices?.[(index + options.length) % options.length]?.focus({ preventScroll: true });
  }
  function show() {
    setOpen(true);
    requestAnimationFrame(() => focus(options.findIndex((o) => o.value === selected?.value)));
  }
  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function move(e: KeyboardEvent, index: number) {
    const positions: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: options.length - 1,
    };
    const next = positions[e.key];
    if (next !== undefined) {
      e.preventDefault();
      focus(next);
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      dismiss();
    }
    if (e.key === 'Tab') dismiss();
  }
  return (
    <div ref={root} className={icon ? s.hero : s.filter}>
      <button
        ref={trigger}
        className={icon ? s.control : s.trigger}
        type="button"
        aria-label={label + ': ' + selected?.label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        onKeyDown={(e) => {
          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            show();
          }
          if (e.key === 'Escape') dismiss();
        }}
        onClick={() => (open ? dismiss() : show())}
      >
        {icon && <Icon name={icon} className={s.fieldIcon} />}
        <span className={icon ? s.fieldCopy : s.filterLabel}>
          <span className={icon ? s.controlLabel : undefined}>{label}</span>
          <span className={icon ? s.value : s.filterValue}>{selected?.label}</span>
        </span>
        {icon && <Icon name="chevron" className={s.chevron} />}
      </button>
      <div
        id={id}
        className={[icon ? s.menu : s.options, open ? s.open : ''].join(' ')}
        aria-hidden={!open}
        role="listbox"
        aria-label={label}
      >
        {icon && (
          <div className={s.menuLabel} aria-hidden>
            Choose {label.toLowerCase()}
          </div>
        )}
        {options.map((o, index) => (
          <button
            key={o.value}
            type="button"
            role="option"
            aria-selected={o.value === selected?.value}
            tabIndex={-1}
            className={icon ? s.option : s.filterOption}
            onKeyDown={(e) => move(e, index)}
            onClick={() => {
              onChange(o.value);
              dismiss();
            }}
          >
            {o.icon && <Icon name={o.icon} className={s.optionIcon} />}
            <span className={icon ? s.optionCopy : undefined}>
              <span className={icon ? s.optionTitle : undefined}>{o.label}</span>
              {o.description && <span className={s.optionDescription}>{o.description}</span>}
            </span>
            {icon && <Icon name="tick" className={s.check} />}
          </button>
        ))}
      </div>
    </div>
  );
}
export function DestinationInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={s.control}>
      <Icon name="mapPin" className={s.fieldIcon} />
      <span className={s.fieldCopy}>
        <span className={s.controlLabel}>Destination</span>
        <input
          type="search"
          autoComplete="off"
          className={s.destInput}
          value={value}
          placeholder="Where to?"
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
    </label>
  );
}
