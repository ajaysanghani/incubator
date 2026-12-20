'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AGE_GROUPS,
  CURRENT_PROFILES,
  fieldErrors,
  IDEA_STEPS,
  INDIAN_STATES,
  INDUSTRY_CATEGORIES,
  MINOR_AGE_GROUP,
  REVENUE_MODELS,
  SUPPORT_OPTIONS,
  TARGET_AUDIENCES,
  TEAM_STATUSES,
  VENTURE_STAGES,
} from '@incubator/core';
import { ATTACHMENT_ACCEPT, MAX_ATTACHMENT_BYTES } from '@/lib/i2ii/attachment';
import { GetGuideLink } from './Actions';
import { CONTACT_EVENT, readIdeaDraft, readPerson, writeIdeaDraft, writePerson } from './draft';
import {
  Checkbox,
  CheckboxGroup,
  FieldError,
  focusFirstError,
  SelectField,
  TextField,
} from './fields';
import { track } from './track';

const PERSON = {
  fullName: '',
  email: '',
  mobile: '',
  city: '',
  state: '',
  ageGroup: '',
  currentProfile: '',
  guardianName: '',
  guardianEmail: '',
};
const IDEA = {
  ideaName: '',
  ideaDescription: '',
  problemStatement: '',
  targetAudience: [] as string[],
  beneficiaries: '',
  proposedSolution: '',
  ventureStage: '',
  industryCategory: '',
  revenueModel: '',
  teamStatus: '',
  capabilitiesNeeded: '',
  supportNeeded: [] as string[],
  expectations: '',
};
const CONSENT = {
  consentAccurate: false,
  consentContact: false,
  consentPrivacy: false,
  consentNoGuarantee: false,
  consentMarketing: false,
};
type Values = typeof PERSON & typeof IDEA & typeof CONSENT;
const STEPS = ['About you', 'About your idea', 'Consent'] as const;
const STEP_FIELDS = [
  Object.keys(PERSON),
  [...Object.keys(IDEA), 'attachment'],
  Object.keys(CONSENT),
];

const pick = (values: Values, keys: object) =>
  Object.fromEntries(Object.keys(keys).map((k) => [k, values[k as keyof Values]]));

/** Keeps only known keys of the right shape, so an old draft can never break the form. */
function restore<T extends object>(defaults: T, saved: Record<string, unknown>): T {
  const out = { ...defaults } as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = saved[key];
    if (Array.isArray(fallback) ? Array.isArray(value) : typeof value === typeof fallback) {
      out[key] = value;
    }
  }
  return out as T;
}

export function IdeaForm() {
  const [values, setValues] = useState<Values>({ ...PERSON, ...IDEA, ...CONSENT });
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ referenceNumber: string; guardianPending: boolean } | null>(
    null,
  );
  const clientToken = useRef('');
  const started = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setValues((v) => ({
      ...v,
      ...restore(PERSON, readPerson()),
      ...restore(IDEA, readIdeaDraft()),
    }));
  }, []);

  // Move focus to the new heading once React has rendered it, so screen readers follow along.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [step, done]);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    if (!started.current) {
      started.current = true;
      track('idea_form_started');
    }
    const next = { ...values, [key]: value };
    setValues(next);
    if (errors[key]) setErrors(({ [key]: _fixed, ...rest }) => rest);
    if (key in PERSON) writePerson(pick(next, PERSON));
    else if (key in IDEA) writeIdeaDraft(pick(next, IDEA));
  }

  function goTo(next: number) {
    setStep(next);
    setProblem('');
  }

  function showErrors(found: Record<string, string>) {
    setErrors(found);
    focusFirstError(form.current);
  }

  function chooseFile(chosen: File | null) {
    const tooBig = chosen && chosen.size > MAX_ATTACHMENT_BYTES;
    setFile(tooBig ? null : chosen);
    setErrors(({ attachment: _old, ...rest }) =>
      tooBig ? { ...rest, attachment: 'Choose a file under 4 MB' } : rest,
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const check = IDEA_STEPS[step]!.safeParse(values);
    if (!check.success) return showErrors(fieldErrors(check.error));
    setErrors({});
    if (step < STEPS.length - 1) return goTo(step + 1);

    setSending(true);
    setProblem('');
    // Reused on retry, so a lost response can never create a second submission.
    clientToken.current ||= crypto.randomUUID();
    const body = new FormData();
    body.set('payload', JSON.stringify({ ...values, clientToken: clientToken.current }));
    body.set('fax_extension', String(new FormData(event.currentTarget).get('fax_extension') ?? ''));
    if (file) body.set('attachment', file);
    try {
      const res = await fetch('/api/i2ii/submissions', { method: 'POST', body });
      const result = await res.json();
      if (res.ok) {
        writeIdeaDraft(null);
        window.dispatchEvent(new Event(CONTACT_EVENT));
        setDone(result);
        return;
      }
      setProblem(result.error);
      if (result.fields) {
        const first = STEP_FIELDS.findIndex((keys) => keys.some((k) => k in result.fields));
        if (first >= 0) setStep(first);
        showErrors(result.fields);
      }
    } catch {
      setProblem('We could not reach the server. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  }

  const text = (
    name: Exclude<keyof Values, 'targetAudience' | 'supportNeeded' | keyof typeof CONSENT>,
  ) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (value: string) => set(name, value),
  });
  const list = (name: 'targetAudience' | 'supportNeeded') => ({
    name,
    values: values[name],
    error: errors[name],
    onChange: (value: string[]) => set(name, value),
  });
  const tick = (name: keyof typeof CONSENT) => ({
    name,
    checked: values[name],
    error: errors[name],
    onChange: (value: boolean) => set(name, value),
  });

  const panel = 'rounded-2xl bg-white p-5 shadow-[0_24px_60px_-30px_rgb(10_42_74/0.45)] sm:p-10';

  if (done) {
    return (
      <div className={panel}>
        <h3 ref={heading} tabIndex={-1} className="font-wide text-2xl font-bold outline-none">
          Thank you for sharing your idea
        </h3>
        <p className="mt-3">Your entrepreneurial journey has begun. Your reference number is</p>
        <p className="font-wide my-3 text-3xl font-bold text-brand" data-testid="reference">
          {done.referenceNumber}
        </p>
        <p>Please note it down. We will use it whenever we talk about your idea.</p>
        {done.guardianPending && (
          <p className="mt-3">
            We are asking your parent or guardian for their consent by email. We will not follow up
            with you until they agree.
          </p>
        )}
        <p className="mt-6 mb-4 max-w-prose">
          You can now explore the Pre-Incubation Knowledge &amp; Checklist to understand the steps
          involved in building a venture.
        </p>
        <GetGuideLink />
      </div>
    );
  }

  const minor = values.ageGroup === MINOR_AGE_GROUP;
  return (
    <form ref={form} onSubmit={submit} noValidate className={panel}>
      <ol className="grid grid-cols-3 gap-2" aria-label="Form progress">
        {STEPS.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? 'step' : undefined}
            className={`border-t-4 pt-2 text-[0.95rem] leading-tight ${
              i <= step ? 'border-brand font-semibold' : 'border-line text-muted'
            }`}
          >
            {i + 1}. {name}
            {i < step && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ol>

      <h3
        ref={heading}
        tabIndex={-1}
        className="font-wide mt-8 mb-6 text-2xl font-bold outline-none"
      >
        {STEPS[step]}
      </h3>

      {step === 0 && (
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField {...text('fullName')} label="Full name" required autoComplete="name" />
          <TextField
            {...text('email')}
            label="Email address"
            required
            type="email"
            autoComplete="email"
          />
          <TextField
            {...text('mobile')}
            label="Mobile number"
            required
            type="tel"
            autoComplete="tel"
          />
          <TextField {...text('city')} label="City" required autoComplete="address-level2" />
          <SelectField {...text('state')} label="State" required options={INDIAN_STATES} />
          <SelectField {...text('ageGroup')} label="Age group" required options={AGE_GROUPS} />
          <SelectField
            {...text('currentProfile')}
            label="Current profile"
            required
            options={CURRENT_PROFILES}
          />
          {minor && (
            <div className="space-y-5 rounded-xl bg-mist p-5 sm:col-span-2">
              <p>
                <strong>You need a parent or guardian’s consent.</strong> We will email them a link
                to agree. Until they do, we will not follow up with you about your idea.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField {...text('guardianName')} label="Parent or guardian’s name" required />
                <TextField
                  {...text('guardianEmail')}
                  label="Parent or guardian’s email"
                  required
                  type="email"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <p className="rounded-xl border-l-4 border-marigold bg-amber-50 p-4">
            <strong>Keep your secrets.</strong> Please do not submit confidential information, trade
            secrets, patent-sensitive technical details or proprietary source code in this form.
            Describe your idea at a level that allows us to understand the opportunity without
            disclosing sensitive intellectual property. Submission does not transfer ownership of
            your idea to us.
          </p>
          <TextField
            {...text('ideaName')}
            label="What is the name of your idea or proposed venture?"
            hint="A working title is fine."
            required
          />
          <TextField
            {...text('ideaDescription')}
            label="Describe your idea in 2–3 sentences"
            required
            rows={4}
            maxLength={1500}
          />
          <TextField
            {...text('problemStatement')}
            label="What problem are you trying to solve?"
            required
            rows={3}
            maxLength={1500}
          />
          <CheckboxGroup
            {...list('targetAudience')}
            label="Who experiences this problem?"
            required
            options={TARGET_AUDIENCES}
          />
          <TextField
            {...text('beneficiaries')}
            label="Who would benefit from your solution?"
            rows={2}
            maxLength={800}
          />
          <TextField
            {...text('proposedSolution')}
            label="What solution are you proposing?"
            required
            rows={3}
            maxLength={1500}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              {...text('ventureStage')}
              label="What stage are you at?"
              required
              options={VENTURE_STAGES}
            />
            <SelectField
              {...text('industryCategory')}
              label="Which category fits best?"
              required
              options={INDUSTRY_CATEGORIES}
            />
            <SelectField
              {...text('revenueModel')}
              label="Potential revenue model"
              options={REVENUE_MODELS}
            />
            <SelectField
              {...text('teamStatus')}
              label="Do you already have a team?"
              options={TEAM_STATUSES}
            />
          </div>
          <CheckboxGroup
            {...list('supportNeeded')}
            label="What kind of support would be useful?"
            options={SUPPORT_OPTIONS}
          />
          <TextField
            {...text('capabilitiesNeeded')}
            label="What capabilities or collaborators are you looking for?"
            rows={2}
            maxLength={800}
          />
          <TextField
            {...text('expectations')}
            label="What do you expect from I2II?"
            rows={2}
            maxLength={800}
          />
          <div>
            <label htmlFor="idea-attachment" className="mb-1.5 block font-semibold">
              Supporting file <span className="font-normal text-muted">(optional)</span>
            </label>
            <p id="idea-attachment-hint" className="mb-2 text-[0.95rem] text-muted">
              PDF, PPTX, DOCX, PNG or JPG, up to 4 MB.
            </p>
            {file ? (
              <p className="flex flex-wrap items-center gap-3">
                <span className="break-all">{file.name}</span>
                <button
                  type="button"
                  onClick={() => chooseFile(null)}
                  className="min-h-11 font-semibold text-brand underline"
                >
                  Remove file
                </button>
              </p>
            ) : (
              <input
                id="idea-attachment"
                type="file"
                accept={ATTACHMENT_ACCEPT}
                aria-invalid={Boolean(errors.attachment)}
                aria-describedby={`idea-attachment-hint${errors.attachment ? ' idea-attachment-error' : ''}`}
                onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
                className="block w-full file:mr-4 file:min-h-11 file:rounded-lg file:border-2 file:border-solid file:border-brand file:bg-white file:px-4 file:font-semibold file:text-brand-ink"
              />
            )}
            {errors.attachment && (
              <FieldError id="idea-attachment-error">{errors.attachment}</FieldError>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <Checkbox {...tick('consentAccurate')}>
            I confirm that the information provided is accurate.
          </Checkbox>
          <Checkbox {...tick('consentContact')}>
            I agree to be contacted regarding my idea and relevant programmes.
          </Checkbox>
          <Checkbox {...tick('consentPrivacy')}>
            I have read and agree to the{' '}
            <Link href="/i2ii/privacy" target="_blank" className="text-brand underline">
              Privacy Policy
            </Link>
            .
          </Checkbox>
          <Checkbox {...tick('consentNoGuarantee')}>
            I understand that submitting an idea does not guarantee incubation, funding or
            acceptance.
          </Checkbox>
          {!minor && (
            <div className="border-t border-line pt-3">
              <Checkbox {...tick('consentMarketing')}>
                Optional: send me occasional emails about events, resources and offers. I can
                unsubscribe at any time.
              </Checkbox>
            </div>
          )}
        </div>
      )}

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Leave this empty
          <input name="fax_extension" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div role="alert" className="mt-6 empty:hidden">
        {problem && <p className="rounded-lg bg-red-50 p-4 text-red-800">{problem}</p>}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          aria-disabled={sending}
          className="min-h-12 rounded-lg bg-brand px-7 text-lg font-semibold text-white hover:bg-brand-ink aria-disabled:opacity-70"
        >
          {step < STEPS.length - 1 ? 'Continue' : sending ? 'Sending your idea…' : 'Send my idea'}
        </button>
        {step > 0 && (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="min-h-12 rounded-lg px-5 font-semibold text-brand-ink hover:bg-mist"
          >
            Back
          </button>
        )}
        <p className="text-[0.95rem] text-muted">
          Your answers are saved on this device as you type.
        </p>
      </div>
    </form>
  );
}
