import { fieldErrors, STUDIO_MIN_FILL_MS, StudioSubmission } from '@incubator/core';
import { isSameOrigin, problem, readJson } from '@/lib/i2ii/http';
import { leadsOpen, saveStudioLead } from '@/lib/venture-studio/leads';

export const runtime = 'nodejs';

/** Venture SaSarjan Studio forms: apply, webinar registration and panelist interest. */
export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return problem(403, 'Please submit the form from our site.');
  if (!leadsOpen()) return problem(503, 'This form is not open yet. Please check back soon.');

  const body = await readJson(request);
  if (!body || typeof body !== 'object') {
    return problem(400, 'We could not read the form. Please try again.');
  }
  const { fax_extension: trap, elapsed, ...answers } = body as Record<string, unknown>;
  // The form always reports how long it was open; without that this is not our form.
  if (typeof elapsed !== 'number') return problem(400, 'We could not read the form.');
  // A hidden field only scripts fill in, or a form sent within seconds: looks fine, saves nothing.
  if (trap || elapsed < STUDIO_MIN_FILL_MS) return Response.json({ ok: true });

  const parsed = StudioSubmission.safeParse(answers);
  if (!parsed.success) {
    return problem(422, 'Some answers need another look.', fieldErrors(parsed.error));
  }
  const saved = await saveStudioLead(parsed.data);
  if (!saved) {
    return problem(502, 'We could not save this just now. Please try again in a minute.');
  }
  return Response.json({ ok: true });
}
