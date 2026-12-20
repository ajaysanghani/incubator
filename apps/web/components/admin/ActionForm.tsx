'use client';

import { useActionState } from 'react';
import type { FormState } from '@/app/admin/actions';

/** A form around a server action that shows its result next to the button. */
export function ActionForm({
  action,
  button,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  button: string;
  children?: React.ReactNode;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-2">
      {children}
      <div className="flex flex-wrap items-center gap-2">
        <button
          disabled={pending}
          className="min-h-9 rounded-md border border-brand bg-white px-3 text-sm font-semibold text-brand-ink hover:bg-mist disabled:opacity-70"
        >
          {pending ? 'Working…' : button}
        </button>
        <span role="status" className={`text-sm ${state.error ? 'text-red-700' : 'text-accent'}`}>
          {state.error ?? state.done}
        </span>
      </div>
    </form>
  );
}
