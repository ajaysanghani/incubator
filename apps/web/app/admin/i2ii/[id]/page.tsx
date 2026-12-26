import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { getProduct, SUBMISSION_STATUSES } from '@incubator/core';
import { ActionForm } from '@/components/admin/ActionForm';
import { AdminHeader, control, formatDate } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/i2ii/admin-auth';
import { getDb, type Activity } from '@/lib/i2ii/db';
import { addNote, askGuardianAgain, updateStatus } from '../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Idea' };

const ACTIVITY: Record<string, string> = {
  submitted: 'Idea submitted',
  confirmation_email_sent: 'Confirmation email sent',
  confirmation_email_failed: 'Confirmation email failed',
  guardian_email_sent: 'Guardian asked for consent',
  guardian_email_failed: 'Guardian email failed',
  guardian_confirmed: 'Guardian agreed',
  guardian_declined: 'Guardian declined',
  paid: 'Bought the guide',
  refunded: 'Guide refunded',
  guide_email_sent: 'Guide link emailed',
  guide_email_failed: 'Guide email failed',
  status_changed: 'Status changed',
  note: 'Internal note',
};

function Timeline({ activity }: { activity: Activity[] }) {
  return (
    <ol className="mt-3 space-y-4">
      {activity.map((a) => (
        <li key={a.id} className="border-l-4 border-line pl-3 text-sm">
          <p className="font-semibold">{ACTIVITY[a.kind] ?? a.kind}</p>
          {a.body && <p className="break-words whitespace-pre-wrap">{a.body}</p>}
          <p className="text-muted">
            {formatDate(a.created_at)}
            {a.actor.includes('@') && ` by ${a.actor}`}
          </p>
        </li>
      ))}
    </ol>
  );
}

export default async function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const detail = await (await getDb()).adminSubmission(id);
  if (!detail) notFound();
  const { submission: s, purchases, activity } = detail;

  const person: [string, React.ReactNode][] = [
    ['Email', <a href={`mailto:${s.email}`}>{s.email}</a>],
    ['Mobile', <a href={`tel:${s.mobile}`}>{s.mobile}</a>],
    ['Place', `${s.city}, ${s.state}`],
    ['Age group', s.age_group],
    ['Profile', s.current_profile],
    ['Marketing emails', s.consent_marketing ? 'Agreed' : 'Not agreed'],
  ];
  const idea: [string, string | null][] = [
    ['Description', s.idea_description],
    ['Problem', s.problem_statement],
    ['Who has the problem', s.target_audience.join(', ')],
    ['Who benefits', s.beneficiaries],
    ['Proposed solution', s.proposed_solution],
    ['Stage', s.venture_stage],
    ['Category', s.industry_category],
    ['Revenue model', s.revenue_model],
    ['Team', s.team_status],
    ['Looking for', s.capabilities_needed],
    ['Support wanted', s.support_needed.join(', ')],
    ['Expectations', s.expectations],
  ];
  const card = 'rounded-xl bg-white p-5 ring-1 ring-line';

  return (
    <>
      <AdminHeader admin={admin} current={null} />
      <Link href="/admin/i2ii" className="text-sm text-brand underline">
        All ideas
      </Link>
      <h1 className="mt-2 text-2xl font-bold break-words">{s.idea_name}</h1>
      <p className="text-muted">
        {s.reference_number}, shared by {s.full_name} on {formatDate(s.created_at)}
      </p>

      {(s.guardian_consent === 'pending' || s.guardian_consent === 'declined') && (
        <div role="note" className="mt-4 rounded-xl bg-amber-100 p-4 text-amber-950">
          <p className="font-semibold">
            Do not contact this person. They are under 18 and their guardian{' '}
            {s.guardian_consent === 'pending' ? 'has not answered yet' : 'declined'}.
          </p>
          <p className="mb-2">
            Guardian: {s.guardian_name}, {s.guardian_email}
          </p>
          {s.guardian_consent === 'pending' && admin.role === 'admin' && (
            <ActionForm action={askGuardianAgain.bind(null, id)} button="Ask the guardian again" />
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
        <div className="space-y-6">
          <section className={card}>
            <h2 className="text-lg font-semibold">The idea</h2>
            <dl className="mt-3 space-y-3">
              {idea.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="break-words whitespace-pre-wrap">{value || 'Not given'}</dd>
                </div>
              ))}
              {s.attachment_url && (
                <div>
                  <dt className="text-sm text-muted">Attachment</dt>
                  <dd>
                    <a
                      href={`/admin/i2ii/${id}/attachment`}
                      className="font-semibold text-brand underline"
                    >
                      Download file
                    </a>{' '}
                    <span className="text-sm text-muted">
                      (from the public; open it with the usual care)
                    </span>
                  </dd>
                </div>
              )}
            </dl>
          </section>
          <section className={card}>
            <h2 className="text-lg font-semibold">History and notes</h2>
            <p className="text-sm text-muted">Only people with dashboard access can see this.</p>
            {admin.role === 'admin' && (
              <div className="mt-3">
                <ActionForm action={addNote.bind(null, id)} button="Add note">
                  <label className="text-sm font-medium">
                    Internal note
                    <textarea name="note" rows={3} maxLength={4000} className={`${control} py-2`} />
                  </label>
                </ActionForm>
              </div>
            )}
            <Timeline activity={activity} />
          </section>
        </div>
        <div className="space-y-6">
          <section className={card}>
            <h2 className="text-lg font-semibold">Status</h2>
            {admin.role === 'admin' ? (
              <div className="mt-2">
                <ActionForm action={updateStatus.bind(null, id)} button="Save status">
                  <label>
                    <span className="sr-only">Status</span>
                    <select
                      key={s.submission_status}
                      name="status"
                      defaultValue={s.submission_status}
                      className={control}
                    >
                      {SUBMISSION_STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </label>
                </ActionForm>
              </div>
            ) : (
              <p>{s.submission_status}</p>
            )}
          </section>
          <section className={card}>
            <h2 className="text-lg font-semibold">{s.full_name}</h2>
            <dl className="mt-2 space-y-2 text-sm [&_a]:text-brand [&_a]:underline">
              {person.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted">{label}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={card}>
            <h2 className="text-lg font-semibold">Purchases</h2>
            {purchases.length === 0 && (
              <p className="text-sm text-muted">Has not bought anything.</p>
            )}
            <ul className="mt-2 space-y-2 text-sm">
              {purchases.map((p) => (
                <li key={p.id}>
                  {getProduct(p.product_code).name}: ₹{p.amount / 100}, {p.payment_status},{' '}
                  {formatDate(p.purchased_at ?? p.created_at)}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
