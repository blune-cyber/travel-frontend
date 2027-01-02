import type { ComponentPropsWithoutRef } from 'react';
import s from './Field.module.css';
export function Field({ label, ...input }: ComponentPropsWithoutRef<'input'> & { label: string }) {
  return (
    <label className={s.fieldLabel}>
      {label}
      <input required className={s.input} {...input} />
    </label>
  );
}
export function Travelers({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Field
      type="number"
      label="Travelers"
      min={1}
      max={12}
      value={value || ''}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
