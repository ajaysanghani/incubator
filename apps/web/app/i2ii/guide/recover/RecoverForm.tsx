'use client';

import { useActionState } from 'react';
import { recoverGuide } from './actions';

export function RecoverForm() {
  const [state, action, pending] = useActionState(recoverGuide, {});
  if (state.sent) {
    return (
      <p role="status" className="rounded-lg bg-mist p-4">
        If that address has a paid download, a new link is on its way. It can take a few minutes;
        check your spam folder too.
      </p>
    );
  }
  return (
    <form action={action} noValidate className="space-y-4">
      <div>
        <label htmlFor="recover-email" className="mb-1.5 block font-semibold">
          Email address you used to buy
        </label>
        <input
          id="recover-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-required="true"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? 'recover-error' : undefined}
          className="block w-full rounded-lg border border-slate-500 px-3.5 py-2.5"
        />
        {state.error && (
          <p id="recover-error" role="alert" className="mt-1.5 font-medium text-red-700">
            {state.error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 rounded-lg bg-brand px-6 text-lg font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
      >
        {pending ? 'Sending…' : 'Email me a new link'}
      </button>
    </form>
  );
}
