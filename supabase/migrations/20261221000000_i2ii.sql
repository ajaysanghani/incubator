-- I2II: idea submissions, guide purchases, downloads, admin access and analytics.
--
-- Access model: browsers never talk to this database. Row Level Security is on for every table
-- with no policies, so the anon and authenticated roles can read and write nothing. The Next.js
-- server uses the secret (service_role) key and only calls the i2ii_* functions below.

-- ── Tables ───────────────────────────────────────────────────────────────────────────────────

create table public.i2ii_submissions (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  client_token uuid not null unique,
  full_name text not null,
  email text not null check (email = lower(email)),
  mobile text not null,
  city text not null,
  state text not null,
  age_group text not null,
  current_profile text not null,
  guardian_name text,
  guardian_email text,
  guardian_consent text not null default 'not_required'
    check (guardian_consent in ('not_required', 'pending', 'confirmed', 'declined')),
  guardian_responded_at timestamptz,
  idea_name text not null,
  idea_description text not null,
  problem_statement text not null,
  target_audience text[] not null default '{}',
  beneficiaries text,
  proposed_solution text not null,
  venture_stage text not null,
  industry_category text not null,
  revenue_model text,
  team_status text,
  capabilities_needed text,
  support_needed text[] not null default '{}',
  expectations text,
  attachment_url text, -- object path in the private i2ii-attachments bucket, not a public URL
  consent_accurate boolean not null check (consent_accurate),
  consent_contact boolean not null check (consent_contact),
  consent_privacy boolean not null check (consent_privacy),
  consent_no_guarantee boolean not null check (consent_no_guarantee),
  consent_marketing boolean not null default false,
  submission_status text not null default 'New Submission'
    check (submission_status in (
      'New Submission', 'Under Review', 'Initial Conversation', 'Opportunity Discovery',
      'Pre-Incubation', 'Incubation Candidate', 'Not Proceeding', 'On Hold')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (age_group <> 'Below 18'
    or (guardian_email is not null and guardian_consent <> 'not_required' and not consent_marketing))
);
create index i2ii_submissions_created_at on public.i2ii_submissions (created_at desc);
create index i2ii_submissions_email on public.i2ii_submissions (email);
create index i2ii_submissions_status on public.i2ii_submissions (submission_status);
create index i2ii_submissions_category on public.i2ii_submissions (industry_category);
create index i2ii_submissions_stage on public.i2ii_submissions (venture_stage);
create index i2ii_submissions_place on public.i2ii_submissions (state, city);

create table public.i2ii_purchases (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.i2ii_submissions (id) on delete set null,
  customer_name text not null,
  email text not null check (email = lower(email)),
  mobile text not null,
  product_code text not null,
  amount integer not null check (amount > 0), -- in paise: 9900 = ₹99
  currency text not null default 'INR',
  payment_provider text not null default 'razorpay',
  payment_order_id text unique,
  payment_id text unique,
  payment_status text not null default 'created'
    check (payment_status in ('created', 'failed', 'paid', 'refunded')),
  failure_reason text,
  purchased_at timestamptz,
  refunded_at timestamptz,
  -- Signed into every download link. Change it to revoke all links issued so far.
  download_token_reference uuid not null default gen_random_uuid(),
  guide_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (payment_status not in ('paid', 'refunded')
    or (payment_id is not null and purchased_at is not null))
);
create index i2ii_purchases_created_at on public.i2ii_purchases (created_at desc);
create index i2ii_purchases_email on public.i2ii_purchases (email, payment_status);
create index i2ii_purchases_submission on public.i2ii_purchases (submission_id);

create table public.i2ii_download_events (
  id bigint generated always as identity primary key,
  purchase_id uuid not null references public.i2ii_purchases (id) on delete cascade,
  downloaded_at timestamptz not null default now(),
  download_status text not null check (download_status in ('issued', 'unavailable'))
);
create index i2ii_download_events_purchase on public.i2ii_download_events (purchase_id, downloaded_at desc);

-- Append-only timeline: status changes, internal notes, emails, payments. Future automation
-- (discovery invitations, pre-incubation) reads from and writes to this table.
create table public.i2ii_activity (
  id bigint generated always as identity primary key,
  submission_id uuid references public.i2ii_submissions (id) on delete cascade,
  purchase_id uuid references public.i2ii_purchases (id) on delete cascade,
  kind text not null,
  body text,
  actor text not null default 'system',
  created_at timestamptz not null default now(),
  check (submission_id is not null or purchase_id is not null)
);
create index i2ii_activity_submission on public.i2ii_activity (submission_id, created_at desc);
create index i2ii_activity_purchase on public.i2ii_activity (purchase_id, created_at desc);

create table public.i2ii_webhook_events (
  event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

-- Anonymous counts only: no visitor identifiers, IP addresses or cookies.
create table public.i2ii_analytics_events (
  id bigint generated always as identity primary key,
  name text not null,
  created_at timestamptz not null default now()
);
create index i2ii_analytics_events_name on public.i2ii_analytics_events (name, created_at desc);

create table public.i2ii_rate_limits (
  key text not null, -- keyed hash, never a raw IP address or email
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (key, window_start)
);

create table public.i2ii_admins (
  email text primary key check (email = lower(email)),
  role text not null default 'viewer' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default now()
);

-- ── Row Level Security and grants ────────────────────────────────────────────────────────────

do $$
declare t text;
begin
  foreach t in array array['i2ii_submissions', 'i2ii_purchases', 'i2ii_download_events',
    'i2ii_activity', 'i2ii_webhook_events', 'i2ii_analytics_events', 'i2ii_rate_limits',
    'i2ii_admins']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- ── Triggers ─────────────────────────────────────────────────────────────────────────────────

create function public.i2ii_touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger i2ii_submissions_touch before update on public.i2ii_submissions
  for each row execute function public.i2ii_touch_updated_at();
create trigger i2ii_purchases_touch before update on public.i2ii_purchases
  for each row execute function public.i2ii_touch_updated_at();

-- ── Submissions ──────────────────────────────────────────────────────────────────────────────

-- Idempotent on clientToken: a retry returns the first submission with created = false.
create function public.i2ii_create_submission(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare v_row public.i2ii_submissions;
begin
  insert into public.i2ii_submissions (
    reference_number, client_token, full_name, email, mobile, city, state, age_group,
    current_profile, guardian_name, guardian_email, guardian_consent, idea_name,
    idea_description, problem_statement, target_audience, beneficiaries, proposed_solution,
    venture_stage, industry_category, revenue_model, team_status, capabilities_needed,
    support_needed, expectations, attachment_url, consent_accurate, consent_contact,
    consent_privacy, consent_no_guarantee, consent_marketing)
  values (
    p->>'referenceNumber', (p->>'clientToken')::uuid, p->>'fullName', p->>'email', p->>'mobile',
    p->>'city', p->>'state', p->>'ageGroup', p->>'currentProfile',
    nullif(p->>'guardianName', ''), nullif(p->>'guardianEmail', ''), p->>'guardianConsent',
    p->>'ideaName', p->>'ideaDescription', p->>'problemStatement',
    array(select jsonb_array_elements_text(p->'targetAudience')), nullif(p->>'beneficiaries', ''),
    p->>'proposedSolution', p->>'ventureStage', p->>'industryCategory', p->>'revenueModel',
    p->>'teamStatus', nullif(p->>'capabilitiesNeeded', ''),
    array(select jsonb_array_elements_text(p->'supportNeeded')), nullif(p->>'expectations', ''),
    p->>'attachmentPath', (p->>'consentAccurate')::boolean, (p->>'consentContact')::boolean,
    (p->>'consentPrivacy')::boolean, (p->>'consentNoGuarantee')::boolean,
    (p->>'consentMarketing')::boolean)
  on conflict (client_token) do nothing
  returning * into v_row;

  if v_row.id is null then
    select * into strict v_row from public.i2ii_submissions
      where client_token = (p->>'clientToken')::uuid;
    return jsonb_build_object(
      'id', v_row.id, 'referenceNumber', v_row.reference_number, 'created', false);
  end if;

  insert into public.i2ii_activity (submission_id, kind) values (v_row.id, 'submitted');
  -- A guide bought earlier with the same email belongs to this person's idea.
  update public.i2ii_purchases set submission_id = v_row.id
    where email = v_row.email and submission_id is null;
  return jsonb_build_object(
    'id', v_row.id, 'referenceNumber', v_row.reference_number, 'created', true);
end $$;

create function public.i2ii_get_submission(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(s) from public.i2ii_submissions s where s.id = p_id
$$;

-- Records the first answer only; returns the stored answer.
create function public.i2ii_set_guardian_consent(p_id uuid, p_confirmed boolean) returns text
language plpgsql set search_path = '' as $$
declare v_answer text := case when p_confirmed then 'confirmed' else 'declined' end;
begin
  update public.i2ii_submissions
    set guardian_consent = v_answer, guardian_responded_at = now()
    where id = p_id and guardian_consent = 'pending';
  if found then
    insert into public.i2ii_activity (submission_id, kind, actor)
      values (p_id, 'guardian_' || v_answer, 'guardian');
  end if;
  return (select guardian_consent from public.i2ii_submissions where id = p_id);
end $$;

-- ── Purchases ────────────────────────────────────────────────────────────────────────────────

create function public.i2ii_create_purchase(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare v_row public.i2ii_purchases;
begin
  insert into public.i2ii_purchases
    (submission_id, customer_name, email, mobile, product_code, amount, currency)
  values (
    (select s.id from public.i2ii_submissions s where s.email = p->>'email'
      order by s.created_at desc limit 1),
    p->>'fullName', p->>'email', p->>'mobile', p->>'productCode', (p->>'amount')::integer,
    p->>'currency')
  returning * into v_row;
  return to_jsonb(v_row);
end $$;

create function public.i2ii_attach_order(p_id uuid, p_order_id text) returns void
language sql set search_path = '' as $$
  update public.i2ii_purchases set payment_order_id = p_order_id
    where id = p_id and payment_order_id is null
$$;

create function public.i2ii_get_purchase(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(x) from public.i2ii_purchases x where x.id = p_id
$$;

create function public.i2ii_get_purchase_by_order(p_order_id text) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(x) from public.i2ii_purchases x where x.payment_order_id = p_order_id
$$;

create function public.i2ii_purchases_for_email(p_email text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb)
  from (select * from public.i2ii_purchases where email = p_email
        order by (payment_status = 'paid') desc, created_at desc limit 5) x
$$;

-- The row lock taken by UPDATE means exactly one caller ever sees newlyPaid = true, however
-- many times the browser callback and webhooks arrive, in whatever order.
create function public.i2ii_mark_paid(
  p_order_id text, p_payment_id text, p_amount integer, p_currency text) returns jsonb
language plpgsql set search_path = '' as $$
declare v_row public.i2ii_purchases;
begin
  update public.i2ii_purchases
    set payment_status = 'paid', payment_id = p_payment_id, purchased_at = now(),
        failure_reason = null
    where payment_order_id = p_order_id and amount = p_amount and currency = p_currency
      and payment_status in ('created', 'failed')
    returning * into v_row;
  if v_row.id is not null then
    insert into public.i2ii_activity (submission_id, purchase_id, kind, body)
      values (v_row.submission_id, v_row.id, 'paid', p_payment_id);
    insert into public.i2ii_analytics_events (name) values ('payment_success');
    return jsonb_build_object('purchase', to_jsonb(v_row), 'newlyPaid', true);
  end if;

  select * into v_row from public.i2ii_purchases where payment_order_id = p_order_id;
  if v_row.id is null then return null; end if;
  if v_row.amount <> p_amount or v_row.currency <> p_currency then
    raise exception 'i2ii: amount mismatch for order %', p_order_id;
  end if;
  return jsonb_build_object('purchase', to_jsonb(v_row), 'newlyPaid', false);
end $$;

-- A failed attempt never overrides a successful one; the buyer may retry the same order.
create function public.i2ii_mark_failed(p_order_id text, p_reason text) returns void
language plpgsql set search_path = '' as $$
begin
  update public.i2ii_purchases
    set payment_status = 'failed', failure_reason = left(p_reason, 300)
    where payment_order_id = p_order_id and payment_status in ('created', 'failed');
  if found then
    insert into public.i2ii_analytics_events (name) values ('payment_failed');
  end if;
end $$;

-- Full refunds end access: the download page checks for status 'paid'.
create function public.i2ii_mark_refunded(p_payment_id text) returns void
language plpgsql set search_path = '' as $$
declare v_row public.i2ii_purchases;
begin
  update public.i2ii_purchases set payment_status = 'refunded', refunded_at = now()
    where payment_id = p_payment_id and payment_status = 'paid' returning * into v_row;
  if v_row.id is not null then
    insert into public.i2ii_activity (submission_id, purchase_id, kind)
      values (v_row.submission_id, v_row.id, 'refunded');
  end if;
end $$;

create function public.i2ii_record_guide_email(p_id uuid, p_sent boolean) returns void
language plpgsql set search_path = '' as $$
declare v_row public.i2ii_purchases;
begin
  update public.i2ii_purchases
    set guide_email_sent_at = case when p_sent then now() else guide_email_sent_at end
    where id = p_id returning * into v_row;
  insert into public.i2ii_activity (submission_id, purchase_id, kind)
    values (v_row.submission_id, p_id,
      case when p_sent then 'guide_email_sent' else 'guide_email_failed' end);
end $$;

create function public.i2ii_record_download(p_id uuid, p_status text) returns void
language plpgsql set search_path = '' as $$
begin
  insert into public.i2ii_download_events (purchase_id, download_status) values (p_id, p_status);
  if p_status = 'issued' then
    insert into public.i2ii_analytics_events (name) values ('guide_downloaded');
  end if;
end $$;

-- Returns true when the event was already processed. An event that was received but failed
-- part-way returns false, so Razorpay's retry runs it again.
create function public.i2ii_begin_webhook(p_event_id text, p_event_type text) returns boolean
language plpgsql set search_path = '' as $$
begin
  insert into public.i2ii_webhook_events (event_id, event_type)
    values (p_event_id, p_event_type) on conflict (event_id) do nothing;
  return (select processed_at is not null from public.i2ii_webhook_events
          where event_id = p_event_id);
end $$;

create function public.i2ii_finish_webhook(p_event_id text) returns void
language sql set search_path = '' as $$
  update public.i2ii_webhook_events set processed_at = now() where event_id = p_event_id
$$;

-- ── Shared helpers ───────────────────────────────────────────────────────────────────────────

create function public.i2ii_log_activity(
  p_submission_id uuid, p_kind text, p_body text, p_actor text) returns void
language sql set search_path = '' as $$
  insert into public.i2ii_activity (submission_id, kind, body, actor)
    values (p_submission_id, p_kind, p_body, p_actor)
$$;

create function public.i2ii_track(p_name text) returns void
language sql set search_path = '' as $$
  insert into public.i2ii_analytics_events (name) values (p_name)
$$;

-- Counts one hit and returns true while the caller is within the limit.
create function public.i2ii_allow(p_key text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql set search_path = '' as $$
declare
  v_start timestamptz :=
    to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.i2ii_rate_limits as r (key, window_start) values (p_key, v_start)
    on conflict (key, window_start) do update set hits = r.hits + 1
    returning r.hits into v_hits;
  if random() < 0.01 then
    delete from public.i2ii_rate_limits where window_start < now() - interval '2 days';
  end if;
  return v_hits <= p_max;
end $$;

-- ── Admin ────────────────────────────────────────────────────────────────────────────────────

create function public.i2ii_admin_role(p_email text) returns text
language sql stable set search_path = '' as $$
  select role from public.i2ii_admins where email = lower(p_email)
$$;

create function public.i2ii_admin_submissions(p jsonb, p_limit integer, p_offset integer)
returns jsonb language sql stable set search_path = '' as $$
  with matched as (
    select s.*, g.paid as guide_bought
    from public.i2ii_submissions s
    cross join lateral (select exists (
      select 1 from public.i2ii_purchases x
      where x.payment_status = 'paid' and (x.submission_id = s.id or x.email = s.email)) as paid) g
    where (p->>'q' is null or position(lower(p->>'q') in
            lower(s.full_name || ' ' || s.email || ' ' || s.idea_name || ' ' || s.reference_number)) > 0)
      and (p->>'category' is null or s.industry_category = p->>'category')
      and (p->>'stage' is null or s.venture_stage = p->>'stage')
      and (p->>'city' is null or position(lower(p->>'city') in lower(s.city)) > 0)
      and (p->>'state' is null or s.state = p->>'state')
      and (p->>'status' is null or s.submission_status = p->>'status')
      and (p->>'guide' is null or g.paid = (p->>'guide' = 'bought'))
  )
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'rows', coalesce((select jsonb_agg(to_jsonb(m) - 'client_token' order by m.created_at desc)
      from (select * from matched order by created_at desc limit p_limit offset p_offset) m),
      '[]'::jsonb))
$$;

create function public.i2ii_admin_purchases(p jsonb, p_limit integer, p_offset integer)
returns jsonb language sql stable set search_path = '' as $$
  with matched as (
    select x.*, i.submitted as idea_submitted,
      (select count(*) from public.i2ii_download_events d
        where d.purchase_id = x.id and d.download_status = 'issued') as downloads
    from public.i2ii_purchases x
    cross join lateral (select exists (
      select 1 from public.i2ii_submissions s
      where s.id = x.submission_id or s.email = x.email) as submitted) i
    where (p->>'q' is null or position(lower(p->>'q') in lower(x.customer_name || ' ' || x.email
            || ' ' || coalesce(x.payment_id, '') || ' ' || coalesce(x.payment_order_id, ''))) > 0)
      and (p->>'status' is null or x.payment_status = p->>'status')
      and (p->>'idea' is null or i.submitted = (p->>'idea' = 'submitted'))
  )
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'rows', coalesce((select jsonb_agg(to_jsonb(m) - 'download_token_reference'
        order by m.created_at desc)
      from (select * from matched order by created_at desc limit p_limit offset p_offset) m),
      '[]'::jsonb))
$$;

create function public.i2ii_admin_submission(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'submission', to_jsonb(s) - 'client_token',
    'purchases', coalesce((select jsonb_agg(to_jsonb(x) - 'download_token_reference'
        order by x.created_at desc) from public.i2ii_purchases x
      where x.submission_id = s.id or x.email = s.email), '[]'::jsonb),
    'activity', coalesce((select jsonb_agg(to_jsonb(a) order by a.created_at desc, a.id desc)
      from public.i2ii_activity a where a.submission_id = s.id), '[]'::jsonb))
  from public.i2ii_submissions s where s.id = p_id
$$;

create function public.i2ii_admin_set_status(p_id uuid, p_status text, p_actor text) returns void
language plpgsql set search_path = '' as $$
declare v_old text;
begin
  select submission_status into v_old from public.i2ii_submissions where id = p_id for update;
  if v_old is null or v_old = p_status then return; end if;
  update public.i2ii_submissions set submission_status = p_status where id = p_id;
  insert into public.i2ii_activity (submission_id, kind, body, actor)
    values (p_id, 'status_changed', v_old || ' → ' || p_status, p_actor);
end $$;

create function public.i2ii_admin_summary() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'submissions', (select count(*) from public.i2ii_submissions),
    'newSubmissions', (select count(*) from public.i2ii_submissions
      where submission_status = 'New Submission'),
    'paid', (select count(*) from public.i2ii_purchases where payment_status = 'paid'),
    'events', coalesce((select jsonb_object_agg(e.name, e.n) from (
      select name, count(*) as n from public.i2ii_analytics_events
      where created_at > now() - interval '30 days' group by name) e), '{}'::jsonb))
$$;

-- Functions are executable by everyone by default; only the server may call these.
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname like 'i2ii\_%'
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

-- ── Private storage ──────────────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('i2ii-attachments', 'i2ii-attachments', false, 4194304, array[
    'application/pdf', 'image/png', 'image/jpeg',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('i2ii-guide', 'i2ii-guide', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;
