'use client';

import { useEffect, useRef, useState } from 'react';
import {
  fieldErrors,
  JOIN_AS,
  NOT_SURE,
  STUDIO_COHORTS,
  STUDIO_TRACKS,
  StudioSubmission,
  TEAM_SIZES,
  VENTURE_TYPES,
  WEBINAR_ROLES,
  type StudioFormKind,
} from '@incubator/core';
import { CheckboxGroup, focusFirstError, SelectField, TextField } from '@/components/i2ii/fields';

type Values = Record<string, string>;

const THANKS: Record<StudioFormKind, [string, string]> = {
  apply: [
    'Thank you, your application is in.',
    'We will email you within a few days about the ₹499 application fee and a time for your 30-minute 1-to-1.',
  ],
  webinar: [
    'You are registered for the 20 January webinar.',
    'We will email you the joining link before the session.',
  ],
  join: [
    'Thank you for offering to co-create with us.',
    'Someone from our team will get in touch to talk about how you would like to take part.',
  ],
};

const SUBMIT: Record<StudioFormKind, string> = {
  apply: 'Send my application',
  webinar: 'Register for the webinar',
  join: 'Send my interest',
};

export function StudioForm({ kind, initial = {} }: { kind: StudioFormKind; initial?: Values }) {
  const [values, setValues] = useState<Values>(initial);
  const [joinAs, setJoinAs] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [failure, setFailure] = useState('');
  const loadedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status === 'done') thanksRef.current?.focus();
  }, [status]);

  const v = (name: string) => values[name] ?? '';
  const set = (name: string) => (value: string) => setValues((old) => ({ ...old, [name]: value }));
  const text = (
    name: string,
    label: string,
    extra: Partial<Parameters<typeof TextField>[0]> = {},
  ) => (
    <TextField
      name={name}
      label={label}
      value={v(name)}
      onChange={set(name)}
      error={errors[name]}
      {...extra}
    />
  );
  const select = (name: string, label: string, options: readonly string[], required = true) => (
    <SelectField
      name={name}
      label={label}
      value={v(name)}
      onChange={set(name)}
      options={options}
      error={errors[name]}
      required={required}
    />
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFailure('');
    const answers = {
      ...values,
      kind,
      ...(kind === 'join' ? { joinAs } : {}),
      page: window.location.pathname,
      referrer: document.referrer.slice(0, 300),
    };
    const parsed = StudioSubmission.safeParse(answers);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      focusFirstError(formRef.current);
      return;
    }
    setErrors({});
    setStatus('sending');
    const trap = (formRef.current?.elements.namedItem('fax_extension') as HTMLInputElement | null)
      ?.value;
    try {
      const res = await fetch('/api/venture-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...answers,
          fax_extension: trap ?? '',
          elapsed: Date.now() - loadedAt.current,
        }),
      });
      if (res.ok) {
        setStatus('done');
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        fields?: Record<string, string>;
      };
      if (data.fields) {
        setErrors(data.fields);
        focusFirstError(formRef.current);
      }
      setFailure(data.error ?? 'We could not send this just now. Please try again in a minute.');
    } catch {
      setFailure('We could not reach our server. Please check your connection and try again.');
    }
    setStatus('idle');
  }

  if (status === 'done') {
    const [title, next] = THANKS[kind];
    return (
      <div role="status" className="rounded-2xl border-2 border-(--c) bg-white p-6">
        <h2 ref={thanksRef} tabIndex={-1} className="font-wide text-2xl font-bold">
          {title}
        </h2>
        <p className="mt-2">{next}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-5">
      {/* A field people cannot see. Only scripts fill it in. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Fax extension
          <input name="fax_extension" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {kind === 'apply' && (
        <fieldset className="grid gap-5">
          <legend className="font-wide mb-1 text-xl font-bold">Your venture</legend>
          {select('track', 'Track', STUDIO_TRACKS)}
          {select('cohort', 'Cohort', STUDIO_COHORTS)}
          {select('ventureType', 'Venture type', [...VENTURE_TYPES, NOT_SURE])}
          {text('ventureName', 'Venture name', { maxLength: 120 })}
          {text('idea', 'What problem are you solving, and for whom?', {
            required: true,
            rows: 5,
            maxLength: 3000,
            hint: 'A few sentences is enough. Tell us what you have done so far, too.',
          })}
          {select('teamSize', 'Team size', TEAM_SIZES)}
          {text('organisation', 'College or organisation', { maxLength: 160 })}
          {text('link', 'Website, deck or demo link', {
            maxLength: 300,
            hint: 'Start with https://',
          })}
        </fieldset>
      )}

      {kind === 'join' && (
        <fieldset className="grid gap-5">
          <legend className="font-wide mb-1 text-xl font-bold">How you would like to help</legend>
          <CheckboxGroup
            name="joinAs"
            label="Join as"
            values={joinAs}
            onChange={setJoinAs}
            options={JOIN_AS}
            error={errors.joinAs}
            required
          />
          {text('organisation', 'Organisation and role', { required: true, maxLength: 160 })}
          {text('expertise', 'Area of expertise', {
            required: true,
            maxLength: 300,
            hint: 'For example a vertical such as Logistics, or a venture type such as SaaS for Bharat.',
          })}
          {text('linkedin', 'LinkedIn profile', { maxLength: 300, hint: 'Start with https://' })}
          {text('message', 'Anything else you would like us to know', {
            rows: 4,
            maxLength: 2000,
          })}
        </fieldset>
      )}

      <fieldset className="grid gap-5">
        <legend className="font-wide mb-1 text-xl font-bold">Your details</legend>
        {text('name', 'Full name', { required: true, autoComplete: 'name', maxLength: 120 })}
        {text('email', 'Email', {
          required: true,
          type: 'email',
          autoComplete: 'email',
          maxLength: 200,
        })}
        {text('phone', 'Phone (WhatsApp preferred)', {
          type: 'tel',
          autoComplete: 'tel',
          maxLength: 20,
          required: kind === 'apply',
        })}
        {text('city', 'City', { autoComplete: 'address-level2', maxLength: 80 })}
        {kind === 'webinar' && select('role', 'What describes you best?', WEBINAR_ROLES)}
        {kind === 'webinar' &&
          select('interest', 'Which cohort interests you most?', STUDIO_COHORTS, false)}
      </fieldset>

      <p className="text-[0.95rem] text-muted">
        We use these details only to get back to you about Venture SaSarjan Studio.
      </p>
      {failure && (
        <p role="alert" className="font-semibold text-red-700">
          {failure}
        </p>
      )}
      <div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-(--c) px-6 py-3 text-lg font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : SUBMIT[kind]}
        </button>
      </div>
    </form>
  );
}
