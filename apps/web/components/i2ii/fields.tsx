'use client';

import { useId } from 'react';

const control =
  'block w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-base text-ink aria-invalid:border-red-700 aria-invalid:border-2';

interface Common {
  name: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  required?: boolean;
}

/** Wires a label, hint and error to one control, so screen readers announce all three. */
function Field({
  label,
  error,
  hint,
  required,
  children,
}: Common & {
  children: (a11y: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
    'aria-required': boolean;
  }) => React.ReactNode;
}) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-1.5 text-[0.95rem] text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
        'aria-required': Boolean(required),
      })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-[0.95rem] font-medium text-red-700">
      {children}
    </p>
  );
}

type TextProps = Common & {
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  rows?: number;
  maxLength?: number;
};

export function TextField({
  value,
  onChange,
  type = 'text',
  autoComplete,
  rows,
  ...common
}: TextProps) {
  const { name, maxLength } = common;
  return (
    <Field {...common}>
      {(a11y) => {
        const shared = {
          ...a11y,
          name,
          value,
          maxLength,
          className: control,
          onChange: (e: { target: { value: string } }) => onChange(e.target.value),
        };
        return rows ? (
          <textarea {...shared} rows={rows} />
        ) : (
          <input {...shared} type={type} autoComplete={autoComplete} />
        );
      }}
    </Field>
  );
}

export function SelectField({
  value,
  onChange,
  options,
  autoComplete,
  ...common
}: Common & {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  autoComplete?: string;
}) {
  return (
    <Field {...common}>
      {(a11y) => (
        <select
          {...a11y}
          name={common.name}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className={control}
        >
          <option value="">Choose…</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function CheckboxGroup({
  name,
  label,
  error,
  required,
  values,
  onChange,
  options,
}: Common & {
  values: readonly string[];
  onChange: (values: string[]) => void;
  options: readonly string[];
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 font-semibold">
        {label}
        <span className="font-normal text-muted">
          {required ? ' (choose all that apply)' : ' (optional, choose any)'}
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-500 bg-white px-4 has-checked:border-brand has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
          >
            <input
              type="checkbox"
              name={name}
              checked={values.includes(option)}
              aria-invalid={Boolean(error)}
              onChange={(e) =>
                onChange(
                  e.target.checked ? [...values, option] : values.filter((v) => v !== option),
                )
              }
              className="size-4 accent-brand"
            />
            {option}
          </label>
        ))}
      </div>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </fieldset>
  );
}

export function Checkbox({
  name,
  checked,
  onChange,
  error,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 py-1.5">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 size-5 shrink-0 accent-brand"
        />
        <span>{children}</span>
      </label>
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

/** Moves focus to the first control marked invalid, once React has rendered the errors. */
export function focusFirstError(form: HTMLElement | null) {
  requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}
