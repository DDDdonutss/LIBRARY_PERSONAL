import type { ComponentProps } from 'react';
import { inputClass, labelClass } from '@/lib/ui';

interface InputFieldProps extends Omit<ComponentProps<'input'>, 'className' | 'onChange'> {
  id: string;
  label: string;
  hint?: string;
  onChange: (value: string) => void;
}

export function InputField({
  id,
  label,
  hint,
  type = 'text',
  onChange,
  ...inputProps
}: InputFieldProps) {
  const hintId = `${id}-hint`;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        type={type}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-ink-faint">
          {hint}
        </p>
      )}
    </div>
  );
}
